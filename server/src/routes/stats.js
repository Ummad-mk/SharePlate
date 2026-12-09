import { Router } from 'express';
import { Claim } from '../models/Claim.js';
import { Donation } from '../models/Donation.js';
import { User } from '../models/User.js';

const router = Router();

router.get('/impact', async (_req, res, next) => {
  try {
    const [confirmedClaims, activeDonations, volunteersCount, donorsCount] = await Promise.all([
      Claim.find({ status: 'picked_up' }).populate('donationId', 'items'),
      Donation.countDocuments({ status: { $in: ['available', 'partially_claimed'] } }),
      User.countDocuments({ role: 'volunteer', isVerified: true }),
      User.countDocuments({ role: 'donor' })
    ]);

    let mealsRescued = 0;
    for (const claim of confirmedClaims) {
      const items = claim.donationId?.items || [];
      for (const line of claim.lines) {
        const item = items.find((i) => i._id.toString() === line.itemId.toString());
        mealsRescued += Math.round(line.qty * (item?.mealsPerUnit || 1));
      }
    }

    res.json({
      mealsRescued,
      activeDonations,
      volunteers: volunteersCount,
      donors: donorsCount,
      kgDiverted: Math.round(mealsRescued * 0.45),
      co2SavedKg: Math.round(mealsRescued * 0.45 * 2.5)
    });
  } catch (err) {
    next(err);
  }
});

export default router;
