import { Router } from 'express';
import {
  cancelDonation,
  createDonation,
  getDonationById,
  listDonations,
  listMyDonations,
  updateDonation
} from '../controllers/donationController.js';
import { createClaim } from '../controllers/claimController.js';
import { optionalAuth, requireAuth } from '../middleware/auth.js';
import { requireRole } from '../middleware/requireRole.js';
import { claimLimiter } from '../middleware/rateLimit.js';
import { validate } from '../middleware/validate.js';
import { createClaimSchema, createDonationSchema, updateDonationSchema } from '../validators/schemas.js';

const router = Router();

router.get('/', listDonations);
router.get('/mine', requireAuth, requireRole('donor', 'admin'), listMyDonations);
router.get('/:id', optionalAuth, getDonationById);
router.post('/', requireAuth, requireRole('donor', 'admin'), validate(createDonationSchema), createDonation);
router.patch('/:id', requireAuth, requireRole('donor', 'admin'), validate(updateDonationSchema), updateDonation);
router.post('/:id/cancel', requireAuth, requireRole('donor', 'admin'), cancelDonation);
router.delete('/:id', requireAuth, requireRole('donor', 'admin'), cancelDonation);
router.post('/:id/claims', requireAuth, requireRole('volunteer', 'admin'), claimLimiter, validate(createClaimSchema), createClaim);

export default router;
