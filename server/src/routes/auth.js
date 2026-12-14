import { Router } from 'express';
import { demoLogin, getMe, login, logout, signup } from '../controllers/authController.js';
import { requireAuth } from '../middleware/auth.js';
import { authLimiter } from '../middleware/rateLimit.js';
import { validate } from '../middleware/validate.js';
import { loginSchema, signupSchema } from '../validators/schemas.js';

const router = Router();

router.post('/signup', authLimiter, validate(signupSchema), signup);
router.post('/login', authLimiter, validate(loginSchema), login);
router.post('/demo-login', authLimiter, demoLogin);
router.post('/logout', logout);
router.get('/me', requireAuth, getMe);

export default router;
