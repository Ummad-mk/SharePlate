import { Router } from 'express';
import {
  demoLogin,
  forgotPassword,
  getMe,
  googleLogin,
  login,
  logout,
  resendVerification,
  resetPassword,
  signup,
  verifyEmail
} from '../controllers/authController.js';
import { requireAuthAllowUnverified } from '../middleware/auth.js';
import { authLimiter, otpLimiter } from '../middleware/rateLimit.js';
import { validate } from '../middleware/validate.js';
import {
  forgotPasswordSchema,
  googleAuthSchema,
  loginSchema,
  resetPasswordSchema,
  signupSchema,
  verifyEmailSchema
} from '../validators/schemas.js';

const router = Router();

router.post('/signup', authLimiter, validate(signupSchema), signup);
router.post('/login', authLimiter, validate(loginSchema), login);
router.post('/google', authLimiter, validate(googleAuthSchema), googleLogin);
router.post('/demo-login', authLimiter, demoLogin);
router.post('/logout', logout);
router.get('/me', requireAuthAllowUnverified, getMe);

router.post('/verify-email', otpLimiter, validate(verifyEmailSchema), verifyEmail);
router.post('/resend-verification', otpLimiter, requireAuthAllowUnverified, resendVerification);
router.post('/forgot-password', otpLimiter, validate(forgotPasswordSchema), forgotPassword);
router.post('/reset-password', otpLimiter, validate(resetPasswordSchema), resetPassword);

export default router;
