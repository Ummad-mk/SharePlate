import { Router } from 'express';
import {
  cancelDonation,
  createDonation,
  getDonationById,
  listDonations,
  listMyDonations,
  updateDonation
} from '../controllers/donationController.js';
import { optionalAuth, requireAuth } from '../middleware/auth.js';
import { requireRole } from '../middleware/requireRole.js';
import { validate } from '../middleware/validate.js';
import { createDonationSchema } from '../validators/schemas.js';

const router = Router();

router.get('/', listDonations);
router.get('/mine', requireAuth, requireRole('donor', 'admin'), listMyDonations);
router.get('/:id', optionalAuth, getDonationById);
router.post('/', requireAuth, requireRole('donor', 'admin'), validate(createDonationSchema), createDonation);
router.patch('/:id', requireAuth, requireRole('donor', 'admin'), updateDonation);
router.post('/:id/cancel', requireAuth, requireRole('donor', 'admin'), cancelDonation);

export default router;
