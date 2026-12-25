import jwt from 'jsonwebtoken';
import { env } from '../config/env.js';
import { User } from '../models/User.js';
import { AppError } from './errorHandler.js';

export function extractToken(req) {
  const authHeader = req.headers.authorization;
  if (authHeader && authHeader.startsWith('Bearer ')) {
    return authHeader.slice(7);
  }
  if (req.cookies && req.cookies.sp_token) {
    return req.cookies.sp_token;
  }
  return null;
}

async function authenticate(req, { allowUnverified }) {
  const token = extractToken(req);
  if (!token) {
    throw new AppError('Authentication required', 401, 'UNAUTHORIZED');
  }
  const payload = jwt.verify(token, env.jwtSecret, { algorithms: ['HS256'] });
  const user = await User.findById(payload.sub).select('-passwordHash');
  if (!user) {
    throw new AppError('User not found', 401, 'UNAUTHORIZED');
  }
  if ((payload.tokenVersion ?? 0) !== (user.tokenVersion ?? 0)) {
    throw new AppError('Session has been revoked', 401, 'UNAUTHORIZED');
  }
  if (!allowUnverified && env.requireEmailVerification && user.emailVerified === false) {
    throw new AppError('Please verify your email address to continue', 403, 'EMAIL_NOT_VERIFIED');
  }
  req.user = user;
}

export async function requireAuth(req, _res, next) {
  try {
    await authenticate(req, { allowUnverified: false });
    next();
  } catch (err) {
    if (err instanceof AppError) return next(err);
    next(new AppError('Invalid or expired token', 401, 'UNAUTHORIZED'));
  }
}

/** Like requireAuth but lets unverified accounts through (verification screens, /me, logout). */
export async function requireAuthAllowUnverified(req, _res, next) {
  try {
    await authenticate(req, { allowUnverified: true });
    next();
  } catch (err) {
    if (err instanceof AppError) return next(err);
    next(new AppError('Invalid or expired token', 401, 'UNAUTHORIZED'));
  }
}

export async function optionalAuth(req, _res, next) {
  try {
    const token = extractToken(req);
    if (!token) return next();
    const payload = jwt.verify(token, env.jwtSecret, { algorithms: ['HS256'] });
    const user = await User.findById(payload.sub).select('-passwordHash');
    if (
      user &&
      (payload.tokenVersion ?? 0) === (user.tokenVersion ?? 0) &&
      !(env.requireEmailVerification && user.emailVerified === false)
    ) {
      req.user = user;
    }
  } catch {
    // ignore invalid optional token
  }
  next();
}
