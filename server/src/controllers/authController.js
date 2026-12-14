import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { env } from '../config/env.js';
import { User } from '../models/User.js';
import { AppError } from '../middleware/errorHandler.js';

function signToken(user) {
  return jwt.sign({ sub: user._id.toString(), role: user.role }, env.jwtSecret, {
    expiresIn: '7d'
  });
}

function setTokenCookie(res, token) {
  res.cookie('sp_token', token, {
    httpOnly: true,
    sameSite: 'lax',
    secure: env.nodeEnv === 'production',
    maxAge: 7 * 24 * 60 * 60 * 1000
  });
}

function toSafeUser(user) {
  const obj = user.toObject ? user.toObject() : { ...user };
  delete obj.passwordHash;
  return obj;
}

export async function signup(req, res, next) {
  try {
    const { name, email, password, role, phone, orgName, baseLocation, radiusKm } = req.body;
    const existing = await User.findOne({ email: email.toLowerCase() });
    if (existing) {
      throw new AppError('Email is already registered', 409, 'EMAIL_EXISTS');
    }
    const passwordHash = await bcrypt.hash(password, 10);
    const user = await User.create({
      name,
      email: email.toLowerCase(),
      passwordHash,
      role,
      phone,
      orgName,
      baseLocation: baseLocation || { type: 'Point', coordinates: [74.3587, 31.5204] },
      radiusKm: radiusKm || 5,
      isVerified: role === 'donor'
    });

    const token = signToken(user);
    setTokenCookie(res, token);
    res.status(201).json({ user: toSafeUser(user), token });
  } catch (err) {
    next(err);
  }
}

export async function login(req, res, next) {
  try {
    const { email, password } = req.body;
    const user = await User.findOne({ email: email.toLowerCase() });
    if (!user) {
      throw new AppError('Invalid email or password', 401, 'INVALID_CREDENTIALS');
    }
    const valid = await bcrypt.compare(password, user.passwordHash);
    if (!valid) {
      throw new AppError('Invalid email or password', 401, 'INVALID_CREDENTIALS');
    }
    const token = signToken(user);
    setTokenCookie(res, token);
    res.json({ user: toSafeUser(user), token });
  } catch (err) {
    next(err);
  }
}

export async function demoLogin(req, res, next) {
  try {
    const requestedRole = String(req.body?.role || 'donor').toLowerCase();
    const emailByRole = {
      donor: 'nishat@shareplate.pk',
      receiver: 'edhi@shareplate.pk',
      volunteer: 'hamza@shareplate.pk',
      admin: 'admin@shareplate.pk'
    };
    const dbRole = requestedRole === 'receiver' ? 'volunteer' : requestedRole;
    const targetEmail = emailByRole[requestedRole] || emailByRole.donor;

    let user = await User.findOne({ email: targetEmail });
    if (!user) {
      user = await User.findOne({ role: dbRole });
    }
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

export function logout(_req, res) {
  res.clearCookie('sp_token');
  res.json({ ok: true });
}

export function getMe(req, res) {
  res.json({ user: toSafeUser(req.user) });
}

export async function updateMe(req, res, next) {
  try {
    const updates = req.body;
    const user = await User.findByIdAndUpdate(
      req.user._id,
      { $set: updates },
      { new: true, runValidators: true }
    ).select('-passwordHash');
    res.json({ user });
  } catch (err) {
    next(err);
  }
}
