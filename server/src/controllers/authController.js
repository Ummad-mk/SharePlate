import crypto from 'node:crypto';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { OAuth2Client } from 'google-auth-library';
import { env } from '../config/env.js';
import { sendMail } from '../config/mailer.js';
import { User } from '../models/User.js';
import { AppError } from '../middleware/errorHandler.js';
import { buildPasswordResetEmail, buildVerificationEmail } from '../services/emailTemplates.js';
import { logSecurityEvent, redactEmail } from '../utils/auditLog.js';
import { resolveOrganizationForEmail } from '../utils/orgDomain.js';

const LOGIN_MAX_FAILURES = 10;
const LOGIN_LOCK_MS = 15 * 60 * 1000;
const failedLoginsByEmail = new Map();

function checkEmailLoginLock(email) {
  if (process.env.NODE_ENV === 'test') return;
  const entry = failedLoginsByEmail.get(email);
  if (!entry) return;
  if (entry.lockedUntil && entry.lockedUntil > Date.now()) {
    throw new AppError('Too many failed login attempts for this account. Please try again later.', 429, 'LOGIN_LOCKED');
  }
  if (entry.lockedUntil && entry.lockedUntil <= Date.now()) {
    failedLoginsByEmail.delete(email);
  }
}

function recordFailedLogin(email) {
  if (process.env.NODE_ENV === 'test') return;
  if (failedLoginsByEmail.size > 5000 && !failedLoginsByEmail.has(email)) {
    const oldest = failedLoginsByEmail.keys().next().value;
    if (oldest !== undefined) failedLoginsByEmail.delete(oldest);
  }
  const entry = failedLoginsByEmail.get(email) || { count: 0, lockedUntil: 0 };
  entry.count += 1;
  if (entry.count >= LOGIN_MAX_FAILURES) {
    entry.lockedUntil = Date.now() + LOGIN_LOCK_MS;
  }
  failedLoginsByEmail.set(email, entry);
}

function clearFailedLogin(email) {
  failedLoginsByEmail.delete(email);
}

const OTP_TTL_MS = 30 * 60 * 1000;
const RESEND_COOLDOWN_MS = 60 * 1000;
const MAX_CODE_ATTEMPTS = 5;

const DUMMY_PASSWORD_HASH = bcrypt.hashSync('shareplate-dummy-timing-guard', 10);

function signToken(user) {
  return jwt.sign(
    {
      sub: user._id.toString(),
      role: user.role,
      tokenVersion: user.tokenVersion ?? 0
    },
    env.jwtSecret,
    { algorithm: 'HS256', expiresIn: '7d' }
  );
}

function safeEqualHex(a, b) {
  if (typeof a !== 'string' || typeof b !== 'string' || a.length !== b.length || a.length === 0) {
    return false;
  }
  return crypto.timingSafeEqual(Buffer.from(a, 'utf8'), Buffer.from(b, 'utf8'));
}

function setTokenCookie(res, token) {
  res.cookie('sp_token', token, {
    httpOnly: true,
    sameSite: env.nodeEnv === 'production' ? 'none' : 'lax',
    secure: env.nodeEnv === 'production',
    maxAge: 7 * 24 * 60 * 60 * 1000
  });
}

function toSafeUser(user) {
  const obj = user.toObject ? user.toObject() : { ...user };
  delete obj.passwordHash;
  delete obj.emailVerification;
  delete obj.passwordReset;
  return obj;
}

async function promoteAdminIfAllowed(user) {
  if (!user) return user;
  if (env.adminEmails.includes(String(user.email || '').toLowerCase())) {
    if (user.role !== 'admin' || !user.isVerified || user.emailVerified === false) {
      user.role = 'admin';
      user.isVerified = true;
      user.emailVerified = true;
      user.emailVerification = undefined;
      await user.save();
    }
  }
  return user;
}

const sha256 = (value) => crypto.createHash('sha256').update(String(value)).digest('hex');

function generateOtp() {
  return {
    code: String(crypto.randomInt(0, 1_000_000)).padStart(6, '0'),
    token: crypto.randomBytes(32).toString('hex')
  };
}

/** Stores a fresh hashed code/token on `user[field]` and emails it. */
async function issueOtp(user, field, buildEmail) {
  const { code, token } = generateOtp();
  user[field] = {
    codeHash: sha256(code),
    tokenHash: sha256(token),
    expiresAt: new Date(Date.now() + OTP_TTL_MS),
    sentAt: new Date(),
    attempts: 0
  };
  await user.save();

  const message = buildEmail({ name: user.name, code, token, email: user.email });
  try {
    const result = await sendMail({ to: user.email, ...message });
    if (result?.skipped) {
      console.warn(
        `[auth] No email provider configured (set RESEND_API_KEY, BREVO_API_KEY, or SMTP_*). Skipped sending ${field} email to ${redactEmail(user.email)}.`
      );
      return { delivered: false };
    }
    return { delivered: true };
  } catch (err) {
    console.error(`[auth] Failed to send ${field} email to ${redactEmail(user.email)}:`, err.message);
    return { delivered: false };
  }
}

function assertCooldown(otp) {
  if (otp?.sentAt && Date.now() - new Date(otp.sentAt).getTime() < RESEND_COOLDOWN_MS) {
    const wait = Math.ceil(
      (RESEND_COOLDOWN_MS - (Date.now() - new Date(otp.sentAt).getTime())) / 1000
    );
    throw new AppError(`Please wait ${wait}s before requesting another code`, 429, 'RESEND_COOLDOWN');
  }
}

/** Validates a submitted token or email+code against stored hashes atomically. */
async function consumeOtp(user, field, { token, code }) {
  const otp = user[field];
  if (!otp?.expiresAt || new Date(otp.expiresAt).getTime() < Date.now()) {
    throw new AppError('This code has expired. Please request a new one.', 400, 'OTP_EXPIRED');
  }
  if (token) {
    if (!safeEqualHex(sha256(token), otp.tokenHash)) {
      throw new AppError('This verification link is invalid or has already been used.', 400, 'OTP_INVALID');
    }
    return;
  }
  if ((otp.attempts || 0) >= MAX_CODE_ATTEMPTS) {
    throw new AppError('Too many incorrect attempts. Please request a new code.', 429, 'OTP_LOCKED');
  }
  if (!code || !safeEqualHex(sha256(code), otp.codeHash)) {
    const updated = await User.findOneAndUpdate(
      { _id: user._id, [`${field}.attempts`]: { $lt: MAX_CODE_ATTEMPTS } },
      { $inc: { [`${field}.attempts`]: 1 } },
      { returnDocument: 'after' }
    );
    if (!updated) {
      throw new AppError('Too many incorrect attempts. Please request a new code.', 429, 'OTP_LOCKED');
    }
    throw new AppError('That code is not correct. Check your email and try again.', 400, 'OTP_INVALID');
  }
}

export async function signup(req, res, next) {
  try {
    const { name, email, password, role, accountType, phone, orgName, baseLocation, locationVerified, radiusKm } = req.body;
    if (locationVerified === false) {
      throw new AppError('Please verify a valid neighborhood location before signing up.', 400, 'INVALID_LOCATION');
    }
    const normalizedEmail = email.toLowerCase();
    const existing = await User.findOne({ email: normalizedEmail });
    if (existing) {
      throw new AppError('Email is already registered', 409, 'EMAIL_EXISTS');
    }
    const orgInfo = await resolveOrganizationForEmail({
      email: normalizedEmail,
      requestedOrgName: orgName
    });
    const passwordHash = await bcrypt.hash(password, 10);
    const needsVerification = env.requireEmailVerification;
    const resolvedAccountType =
      accountType ||
      (role === 'donor' ? 'donor' : orgInfo.orgDomain ? 'receiver' : 'volunteer');
    const user = await User.create({
      name,
      email: normalizedEmail,
      passwordHash,
      role,
      accountType: resolvedAccountType,
      phone,
      orgName: orgInfo.orgName || orgName,
      orgDomain: orgInfo.orgDomain,
      baseLocation: baseLocation || { type: 'Point', coordinates: [74.3587, 31.5204] },
      radiusKm: radiusKm || 5,
      isVerified: role === 'donor' || orgInfo.inheritedVerified,
      emailVerified: !needsVerification,
      termsAcceptedAt: new Date()
    });

    let verificationEmailSent = false;
    if (needsVerification) {
      const { delivered } = await issueOtp(user, 'emailVerification', buildVerificationEmail);
      verificationEmailSent = delivered;
    }

    const token = signToken(user);
    setTokenCookie(res, token);
    res.status(201).json({
      user: toSafeUser(user),
      token,
      requiresVerification: needsVerification,
      verificationEmailSent
    });
  } catch (err) {
    next(err);
  }
}

export async function login(req, res, next) {
  try {
    const normalizedEmail = String(req.body.email || '').toLowerCase();
    checkEmailLoginLock(normalizedEmail);
    const { password } = req.body;
    const user = await User.findOne({ email: normalizedEmail });
    const hashToCompare = user?.passwordHash || DUMMY_PASSWORD_HASH;
    const valid = await bcrypt.compare(password, hashToCompare);
    if (!user || !user.passwordHash || !valid) {
      recordFailedLogin(normalizedEmail);
      logSecurityEvent('auth.login_failed', req, { email: redactEmail(normalizedEmail) });
      throw new AppError('Invalid email or password', 401, 'INVALID_CREDENTIALS');
    }
    clearFailedLogin(normalizedEmail);
    if (!user.orgDomain) {
      const orgInfo = await resolveOrganizationForEmail({
        email: user.email,
        requestedOrgName: user.orgName
      });
      if (orgInfo.orgDomain) {
        user.orgDomain = orgInfo.orgDomain;
        user.orgName = user.orgName || orgInfo.orgName;
        if (orgInfo.inheritedVerified && !user.isVerified) {
          user.isVerified = true;
        }
        await user.save();
      }
    }
    if (user.emailVerified !== false) {
      await promoteAdminIfAllowed(user);
    }
    const token = signToken(user);
    setTokenCookie(res, token);
    res.json({
      user: toSafeUser(user),
      token,
      requiresVerification: env.requireEmailVerification && user.emailVerified === false
    });
  } catch (err) {
    next(err);
  }
}

/** POST /auth/google  { idToken, role } */
export async function googleLogin(req, res, next) {
  try {
    if (!env.googleClientId) {
      throw new AppError('Google sign-in is not configured on the server yet.', 503, 'GOOGLE_NOT_CONFIGURED');
    }
    const { idToken, role, accountType } = req.body;
    const oauthClient = new OAuth2Client(env.googleClientId);
    let ticket;
    try {
      ticket = await oauthClient.verifyIdToken({
        idToken,
        audience: env.googleClientId
      });
    } catch {
      throw new AppError('Invalid or expired Google credential.', 401, 'GOOGLE_INVALID');
    }

    const payload = ticket.getPayload();
    if (!payload?.email || !payload.email_verified) {
      throw new AppError('Google account email is not verified.', 401, 'GOOGLE_EMAIL_UNVERIFIED');
    }

    const email = payload.email.toLowerCase();
    let user = await User.findOne({ email });
    if (!user) {
      const isAdminEmail = env.adminEmails.includes(email);
      const orgInfo = await resolveOrganizationForEmail({ email, requestedOrgName: '' });
      let resolvedRole = isAdminEmail ? 'admin' : role;
      if (!resolvedRole && orgInfo.existingOrgFound) {
        resolvedRole = 'volunteer';
      }
      if (!resolvedRole) {
        return res.json({
          requiresRole: true,
          googleProfile: {
            name: payload.name || email.split('@')[0],
            email,
            avatar: payload.picture || ''
          }
        });
      }
      const resolvedAccountType = isAdminEmail
        ? 'admin'
        : accountType ||
          (resolvedRole === 'donor'
            ? 'donor'
            : orgInfo.existingOrgFound || orgInfo.orgDomain
              ? 'receiver'
              : 'volunteer');
      user = await User.create({
        name: payload.name || email.split('@')[0],
        email,
        passwordHash: '',
        authProvider: 'google',
        googleId: payload.sub || '',
        avatar: payload.picture || '',
        role: resolvedRole,
        accountType: resolvedAccountType,
        orgName: orgInfo.orgName,
        orgDomain: orgInfo.orgDomain,
        isVerified: isAdminEmail || resolvedRole === 'donor' || orgInfo.inheritedVerified,
        emailVerified: true,
        termsAcceptedAt: new Date()
      });
    } else {
      if (user.googleId && payload.sub && user.googleId !== payload.sub) {
        throw new AppError('Google account mismatch for this email.', 401, 'GOOGLE_MISMATCH');
      }
      let dirty = false;
      if (!user.orgDomain) {
        const orgInfo = await resolveOrganizationForEmail({
          email: user.email,
          requestedOrgName: user.orgName
        });
        if (orgInfo.orgDomain) {
          user.orgDomain = orgInfo.orgDomain;
          user.orgName = user.orgName || orgInfo.orgName;
          if (orgInfo.inheritedVerified && !user.isVerified) {
            user.isVerified = true;
          }
          dirty = true;
        }
      }
      if (!user.googleId && payload.sub) {
        user.googleId = payload.sub;
        dirty = true;
      }
      if (!user.avatar && payload.picture) {
        user.avatar = payload.picture;
        dirty = true;
      }
      if (user.emailVerified === false) {
        // Prevent pre-registration account takeover: clear any attacker-set password and revoke prior JWTs.
        user.passwordHash = '';
        user.authProvider = 'google';
        user.emailVerified = true;
        user.emailVerification = undefined;
        user.tokenVersion = (user.tokenVersion ?? 0) + 1;
        dirty = true;
      }
      if (dirty) await user.save();
    }

    await promoteAdminIfAllowed(user);
    const token = signToken(user);
    setTokenCookie(res, token);
    res.json({ user: toSafeUser(user), token, requiresVerification: false });
  } catch (err) {
    next(err);
  }
}

export async function demoLogin(req, res, next) {
  try {
    if (!env.allowDemoLogin) {
      throw new AppError('Demo login is disabled', 403, 'DEMO_DISABLED');
    }
    const requestedRole = String(req.body?.role || 'donor').toLowerCase();
    const emailByRole = {
      donor: 'nishat@shareplate.pk',
      receiver: 'edhi@shareplate.pk',
      volunteer: 'hamza@shareplate.pk'
    };
    const targetEmail = emailByRole[requestedRole];
    if (!targetEmail) {
      throw new AppError('Demo login is not available for that role', 403, 'DEMO_ROLE_DISABLED');
    }

    const user = await User.findOne({ email: targetEmail });
    if (!user) {
      throw new AppError('Demo account not found in database. Run server seed.', 404, 'NOT_FOUND');
    }

    const token = signToken(user);
    setTokenCookie(res, token);
    res.json({ user: toSafeUser(user), token });
  } catch (err) {
    next(err);
  }
}

export async function logout(req, res) {
  try {
    const authHeader = req.headers.authorization;
    const token =
      authHeader && authHeader.startsWith('Bearer ')
        ? authHeader.slice(7)
        : req.cookies?.sp_token || null;
    if (token) {
      const payload = jwt.verify(token, env.jwtSecret, { algorithms: ['HS256'] });
      if (payload?.sub) {
        await User.updateOne({ _id: payload.sub }, { $inc: { tokenVersion: 1 } });
      }
    }
  } catch {
    // Always clear cookie even if token is expired/invalid.
  }
  res.clearCookie('sp_token', {
    sameSite: env.nodeEnv === 'production' ? 'none' : 'lax',
    secure: env.nodeEnv === 'production'
  });
  res.json({ ok: true });
}

export function getMe(req, res) {
  res.json({
    user: toSafeUser(req.user),
    requiresVerification: env.requireEmailVerification && req.user.emailVerified === false
  });
}

export async function updateMe(req, res, next) {
  try {
    const updates = req.body;
    const user = await User.findByIdAndUpdate(
      req.user._id,
      { $set: updates },
      { returnDocument: 'after', runValidators: true }
    ).select('-passwordHash');
    res.json({ user });
  } catch (err) {
    next(err);
  }
}

/** POST /auth/verify-email  { token } | { email, code } */
export async function verifyEmail(req, res, next) {
  try {
    const { token, email, code } = req.body;
    const user = await User.findOne({ email: String(email).toLowerCase() }).select(
      '+emailVerification'
    );
    // Same message for unknown email / already verified to avoid account enumeration.
    if (!user) {
      throw new AppError('That code is not correct. Check your email and try again.', 400, 'OTP_INVALID');
    }
    if (user.emailVerified !== false) {
      // Do NOT issue a session token without verifying credentials or an OTP.
      throw new AppError('That code is not correct. Check your email and try again.', 400, 'OTP_INVALID');
    }

    await consumeOtp(user, 'emailVerification', { token, code });

    const verifiedUser = await User.findOneAndUpdate(
      { _id: user._id, emailVerified: false },
      { $set: { emailVerified: true }, $unset: { emailVerification: '' } },
      { returnDocument: 'after' }
    );
    if (!verifiedUser) {
      throw new AppError('That code is not correct. Check your email and try again.', 400, 'OTP_INVALID');
    }
    await promoteAdminIfAllowed(verifiedUser);

    const sessionToken = signToken(verifiedUser);
    setTokenCookie(res, sessionToken);
    res.json({ user: toSafeUser(verifiedUser), token: sessionToken });
  } catch (err) {
    next(err);
  }
}

/** POST /auth/resend-verification (authenticated, unverified) */
export async function resendVerification(req, res, next) {
  try {
    const user = await User.findById(req.user._id).select('+emailVerification');
    if (user.emailVerified !== false) {
      return res.json({ ok: true, alreadyVerified: true });
    }
    assertCooldown(user.emailVerification);
    const { delivered } = await issueOtp(user, 'emailVerification', buildVerificationEmail);
    res.json({ ok: true, delivered, cooldownSeconds: RESEND_COOLDOWN_MS / 1000 });
  } catch (err) {
    next(err);
  }
}

/** POST /auth/forgot-password  { email } — always answers 200 to prevent enumeration. */
export async function forgotPassword(req, res, next) {
  try {
    const user = await User.findOne({ email: String(req.body.email).toLowerCase() }).select(
      '+passwordReset'
    );
    if (user) {
      try {
        assertCooldown(user.passwordReset);
        await issueOtp(user, 'passwordReset', buildPasswordResetEmail);
      } catch (err) {
        if (!(err instanceof AppError)) throw err;
      }
    }
    res.json({ ok: true });
  } catch (err) {
    next(err);
  }
}

/** POST /auth/reset-password  { email, token | code, password } */
export async function resetPassword(req, res, next) {
  try {
    const { email, token, code, password } = req.body;
    const user = await User.findOne({ email: String(email).toLowerCase() }).select(
      '+passwordReset +emailVerification'
    );
    if (!user) {
      throw new AppError('That code is not correct. Check your email and try again.', 400, 'OTP_INVALID');
    }
    try {
      await consumeOtp(user, 'passwordReset', { token, code });
    } catch (err) {
      if (err?.code === 'OTP_EXPIRED') {
        throw new AppError('That code is not correct. Check your email and try again.', 400, 'OTP_INVALID');
      }
      throw err;
    }

    const passwordHash = await bcrypt.hash(password, 10);
    const updatedUser = await User.findOneAndUpdate(
      {
        _id: user._id,
        'passwordReset.expiresAt': { $gt: new Date() },
        ...(token
          ? { 'passwordReset.tokenHash': sha256(token) }
          : { 'passwordReset.codeHash': sha256(code) })
      },
      {
        $set: { passwordHash, emailVerified: true },
        $unset: { passwordReset: '', emailVerification: '' },
        $inc: { tokenVersion: 1 }
      },
      { returnDocument: 'after' }
    );
    if (!updatedUser) {
      throw new AppError('That code is not correct. Check your email and try again.', 400, 'OTP_INVALID');
    }
    res.clearCookie('sp_token', {
      sameSite: env.nodeEnv === 'production' ? 'none' : 'lax',
      secure: env.nodeEnv === 'production'
    });
    res.json({ ok: true });
  } catch (err) {
    next(err);
  }
}
