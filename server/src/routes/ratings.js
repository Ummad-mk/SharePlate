import { Router } from 'express';
import { Claim } from '../models/Claim.js';
import { Rating } from '../models/Rating.js';
import { requireAuth } from '../middleware/auth.js';
import { validate } from '../middleware/validate.js';
import { ratingSchema } from '../validators/schemas.js';
import { AppError } from '../middleware/errorHandler.js';

const router = Router({ mergeParams: true });

router.post('/', requireAuth, validate(ratingSchema), async (req, res, next) => {
  try {
    const claim = await Claim.findById(req.params.id).populate('donationId');
    if (!claim) throw new AppError('Claim not found', 404, 'NOT_FOUND');
    if (claim.status !== 'picked_up') {
      throw new AppError('Ratings can only be submitted after pickup is confirmed', 409, 'NOT_PICKED_UP');
    }

    if (!claim.donationId) throw new AppError('Associated donation not found', 404, 'NOT_FOUND');
    const isClaimant = claim.claimantId.toString() === req.user._id.toString();
    const isDonor = claim.donationId.donorId.toString() === req.user._id.toString();
    if (!isClaimant && !isDonor) {
      throw new AppError('Only claim participants can submit ratings', 403, 'FORBIDDEN');
    }

    const toUser = isClaimant ? claim.donationId.donorId : claim.claimantId;
    const rating = await Rating.create({
      claimId: claim._id,
      fromUser: req.user._id,
      toUser,
      stars: req.body.stars,
      comment: req.body.comment
    });

    res.status(201).json({ rating });
  } catch (err) {
    next(err);
  }
});

export default router;
