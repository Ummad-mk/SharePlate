import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import cookieParser from 'cookie-parser';
import { env } from './config/env.js';
import { sanitizeInput } from './middleware/sanitize.js';
import { AppError, errorHandler, notFoundHandler } from './middleware/errorHandler.js';
import authRoutes from './routes/auth.js';
import userRoutes from './routes/users.js';
import donationRoutes from './routes/donations.js';
import claimRoutes from './routes/claims.js';
import notificationRoutes from './routes/notifications.js';
import statsRoutes from './routes/stats.js';
import adminRoutes from './routes/admin.js';
import uploadRoutes from './routes/upload.js';
import aiRoutes from './routes/ai.js';
import dispatchRoutes from './routes/dispatches.js';
import scheduleRoutes from './routes/schedules.js';
import contactRoutes from './routes/contact.js';
import chatRoutes from './routes/chat.js';
import storyRoutes from './routes/stories.js';
import { redisStatus } from './config/redis.js';
import { logSecurityEvent } from './utils/auditLog.js';

export function isAllowedOrigin(origin) {
  if (!origin) return true;
  const normalized = origin.replace(/\/$/, '');
  return env.corsOrigins.some((o) => {
    if (o === normalized) return true;
    try {
      const a = new URL(o);
      const b = new URL(normalized);
      return a.protocol === b.protocol && (a.host === b.host || `www.${a.host}` === b.host || a.host === `www.${b.host}`);
    } catch {
      return false;
    }
  });
}

const PUBLIC_AUTH_PATHS = new Set([
  '/api/auth/login',
  '/api/auth/signup',
  '/api/auth/google',
  '/api/auth/forgot-password',
  '/api/auth/reset-password',
  '/api/auth/verify-email'
]);

export function createApp() {
  const app = express();

  // Render / Vercel sit behind a proxy; needed for correct client IPs in rate limiting.
  app.set('trust proxy', 1);

  app.use(helmet());
  app.use(
    cors({
      origin(origin, callback) {
        return callback(null, isAllowedOrigin(origin));
      },
      credentials: true
    })
  );
  app.use(express.json({ limit: '2mb' }));
  app.use(cookieParser());
  // CSRF defense for cookie-authenticated state-changing requests.
  // Allows trusted cross-site origins (e.g. shareplate.online -> *.onrender.com)
  // while blocking untrusted origins and missing Origin/Referer headers.
  app.use((req, _res, next) => {
    const isMutating = !['GET', 'HEAD', 'OPTIONS'].includes(req.method);
    const hasCookieAuth = Boolean(req.cookies?.sp_token) && !req.headers.authorization;
    if (isMutating && hasCookieAuth && !PUBLIC_AUTH_PATHS.has(req.path)) {
      if (req.headers.origin) {
        if (!isAllowedOrigin(req.headers.origin)) {
          logSecurityEvent('csrf.blocked', req, { reason: 'origin_mismatch' });
          return next(new AppError('Cross-site request blocked', 403, 'CSRF_BLOCKED'));
        }
      } else if (req.headers.referer) {
        try {
          if (!isAllowedOrigin(new URL(req.headers.referer).origin)) {
            logSecurityEvent('csrf.blocked', req, { reason: 'referer_mismatch' });
            return next(new AppError('Cross-site request blocked', 403, 'CSRF_BLOCKED'));
          }
        } catch {
          logSecurityEvent('csrf.blocked', req, { reason: 'invalid_referer' });
          return next(new AppError('Cross-site request blocked', 403, 'CSRF_BLOCKED'));
        }
      } else {
        logSecurityEvent('csrf.blocked', req, { reason: 'missing_origin_referer' });
        return next(new AppError('Cross-site request blocked', 403, 'CSRF_BLOCKED'));
      }
    }
    next();
  });
  app.use(sanitizeInput);

  app.get('/api/health', (_req, res) => {
    res.json({
      ok: true,
      service: 'shareplate-server',
      redis: redisStatus(),
      emailVerification: env.requireEmailVerification,
      timestamp: new Date().toISOString()
    });
  });

  app.use('/api/auth', authRoutes);
  app.use('/api/users', userRoutes);
  app.use('/api/donations', donationRoutes);
  app.use('/api/claims', claimRoutes);
  app.use('/api/notifications', notificationRoutes);
  app.use('/api/stats', statsRoutes);
  app.use('/api/admin', adminRoutes);
  app.use('/api/upload', uploadRoutes);
  app.use('/api/ai', aiRoutes);
  app.use('/api/dispatches', dispatchRoutes);
  app.use('/api/schedules', scheduleRoutes);
  app.use('/api/contact', contactRoutes);
  app.use('/api/chat', chatRoutes);
  app.use('/api/stories', storyRoutes);

  app.use(notFoundHandler);
  app.use(errorHandler);

  return app;
}
