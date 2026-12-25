import rateLimit from 'express-rate-limit';

const skipInTest = () => process.env.NODE_ENV === 'test';

export const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 30,
  skip: skipInTest,
  standardHeaders: true,
  legacyHeaders: false,
  message: { message: 'Too many auth requests, please try again later', code: 'RATE_LIMITED' }
});

export const otpLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 20,
  skip: skipInTest,
  standardHeaders: true,
  legacyHeaders: false,
  message: { message: 'Too many verification attempts, please try again later', code: 'RATE_LIMITED' }
});

export const claimLimiter = rateLimit({
  windowMs: 60 * 1000,
  max: 20,
  skip: skipInTest,
  standardHeaders: true,
  legacyHeaders: false,
  message: { message: 'Too many claim requests, slow down', code: 'RATE_LIMITED' }
});

export const chatLimiter = rateLimit({
  windowMs: 60 * 1000,
  max: 40,
  skip: skipInTest,
  standardHeaders: true,
  legacyHeaders: false,
  message: { message: 'Too many messages sent, slow down', code: 'RATE_LIMITED' }
});

export const uploadLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 30,
  skip: skipInTest,
  standardHeaders: true,
  legacyHeaders: false,
  message: { message: 'Too many uploads, try again later', code: 'RATE_LIMITED' }
});

export const contactLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 8,
  skip: skipInTest,
  standardHeaders: true,
  legacyHeaders: false,
  message: { message: 'Too many inquiries sent, please try again later', code: 'RATE_LIMITED' }
});
