import { Router } from 'express';
import {
  cancelClaim,
  confirmPickup,
  listMyClaims,
  markCollected,
  recordHandoverProof,
  reportClaim
} from '../controllers/claimController.js';
import { requireAuth } from '../middleware/auth.js';
import { requireRole } from '../middleware/requireRole.js';
import { validate } from '../middleware/validate.js';
import { confirmClaimSchema, handoverSchema, reportSchema } from '../validators/schemas.js';
import messagesRoutes from './messages.js';
import ratingsRoutes from './ratings.js';

const router = Router();

router.get('/mine', requireAuth, requireRole('volunteer', 'admin'), listMyClaims);
router.post('/:id/collect', requireAuth, markCollected);
router.post('/:id/confirm', requireAuth, validate(confirmClaimSchema), confirmPickup);
router.post('/:id/cancel', requireAuth, cancelClaim);
router.post('/:id/report', requireAuth, validate(reportSchema), reportClaim);
router.post('/:id/handover', requireAuth, validate(handoverSchema), recordHandoverProof);
router.use('/:id/messages', messagesRoutes);
router.use('/:id/ratings', ratingsRoutes);

export default router;
