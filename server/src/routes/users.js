import { Router } from 'express';
import { updateMe } from '../controllers/authController.js';
import { requireAuth } from '../middleware/auth.js';
import { validate } from '../middleware/validate.js';
import { updateProfileSchema } from '../validators/schemas.js';

const router = Router();

router.patch('/me', requireAuth, validate(updateProfileSchema), updateMe);

export default router;
