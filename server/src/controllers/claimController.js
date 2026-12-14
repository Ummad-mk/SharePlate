import { Claim } from '../models/Claim.js';
import { Donation } from '../models/Donation.js';
import { Notification } from '../models/Notification.js';
import { Report } from '../models/Report.js';
import { AppError } from '../middleware/errorHandler.js';
import { createAtomicClaim } from '../services/claimService.js';
import { recomputeDonationStatus } from '../services/statusService.js';

export async function createClaim(req, res, next) {
  try {
    const io = req.app.get('io');
    const result = await createAtomicClaim({
      donationId: req.params.id,
      claimant: req.user,
      lines: req.body.lines,
      io
    });
    res.status(201).json(result);
  } catch (err) {
    next(err);
  }
}

export async function listMyClaims(req, res, next) {
  try {
    const claims = await Claim.find({ claimantId: req.user._id })
      .populate('donationId')
      .sort({ createdAt: -1 });
    res.json({ claims });
  } catch (err) {
    next(err);
  }
}

export async function markCollected(req, res, next) {
  try {
    const claim = await Claim.findById(req.params.id);
    if (!claim) throw new AppError('Claim not found', 404, 'NOT_FOUND');
    if (claim.claimantId.toString() !== req.user._id.toString()) {
      throw new AppError('Only the claimant can mark collected', 403, 'FORBIDDEN');
    }
    if (claim.status !== 'claimed') {
      throw new AppError('Claim cannot be marked collected in its current state', 409, 'INVALID_STATE');
    }

    claim.status = 'collected';
    claim.collectedAt = new Date();
    await claim.save();

    const io = req.app.get('io');
    if (io) io.to(`claim:${claim._id}`).emit('claim:updated', claim);

    res.json({ claim });
  } catch (err) {
    next(err);
  }
}

export async function confirmPickup(req, res, next) {
  try {
    const claim = await Claim.findById(req.params.id).populate('donationId');
    if (!claim) throw new AppError('Claim not found', 404, 'NOT_FOUND');

    const donation = claim.donationId;
    if (
      donation.donorId.toString() !== req.user._id.toString() &&
      req.user.role !== 'admin'
    ) {
      throw new AppError('Only the donor can confirm pickup', 403, 'FORBIDDEN');
    }

    if (claim.codeLockedUntil && claim.codeLockedUntil > new Date()) {
      throw new AppError('Too many failed code attempts. Try again in 10 minutes.', 429, 'CODE_LOCKED');
    }

    if (req.body.code !== claim.pickupCode) {
      claim.failedCodeAttempts = (claim.failedCodeAttempts || 0) + 1;
      if (claim.failedCodeAttempts >= 5) {
        claim.codeLockedUntil = new Date(Date.now() + 10 * 60 * 1000);
      }
      await claim.save();
      throw new AppError('Incorrect pickup code', 400, 'INVALID_CODE');
    }

    claim.status = 'picked_up';
    claim.confirmedAt = new Date();
    claim.confirmedBy = 'donor';
    claim.failedCodeAttempts = 0;
    claim.codeLockedUntil = null;
    await claim.save();

    await recomputeDonationStatus(donation);

    const io = req.app.get('io');
    if (io) io.to(`claim:${claim._id}`).emit('claim:updated', claim);

    res.json({ claim });
  } catch (err) {
    next(err);
  }
}

export async function cancelClaim(req, res, next) {
  try {
    const claim = await Claim.findById(req.params.id);
    if (!claim) throw new AppError('Claim not found', 404, 'NOT_FOUND');
    if (claim.claimantId.toString() !== req.user._id.toString()) {
      throw new AppError('Only the claimant can cancel this claim', 403, 'FORBIDDEN');
    }
    if (!['claimed', 'collected'].includes(claim.status)) {
      throw new AppError('Claim cannot be cancelled in its current state', 409, 'INVALID_STATE');
    }

    claim.status = 'cancelled';
    await claim.save();

    // Return claimed quantities back to donation items
    const incUpdate = {};
    const arrayFilters = [];
    claim.lines.forEach((l, idx) => {
      incUpdate[`items.$[item${idx}].remainingQty`] = l.qty;
      arrayFilters.push({ [`item${idx}._id`]: l.itemId });
    });
    await Donation.updateOne({ _id: claim.donationId }, { $inc: incUpdate }, { arrayFilters });

    const donation = await recomputeDonationStatus(await Donation.findById(claim.donationId));

    const io = req.app.get('io');
    if (io) {
      io.to(`claim:${claim._id}`).emit('claim:updated', claim);
      const publicCopy = donation.toObject();
      delete publicCopy.address;
      delete publicCopy.location;
      io.to('browse').emit('donation:updated', publicCopy);
    }

    res.json({ claim, donation });
  } catch (err) {
    next(err);
  }
}

export async function reportClaim(req, res, next) {
  try {
    const claim = await Claim.findById(req.params.id).populate('donationId');
    if (!claim) throw new AppError('Claim not found', 404, 'NOT_FOUND');

    const isClaimant = claim.claimantId.toString() === req.user._id.toString();
    const isDonor = claim.donationId.donorId.toString() === req.user._id.toString();
    if (!isClaimant && !isDonor && req.user.role !== 'admin') {
      throw new AppError('Not allowed to report this claim', 403, 'FORBIDDEN');
    }

    claim.status = 'disputed';
    claim.reportedFlag = true;
    await claim.save();

    const report = await Report.create({
      claimId: claim._id,
      messageId: req.body.messageId || null,
      reporterId: req.user._id,
      reason: req.body.reason
    });

    const io = req.app.get('io');
    if (io) io.to(`claim:${claim._id}`).emit('claim:updated', claim);

    res.status(201).json({ report, claim });
  } catch (err) {
    next(err);
  }
}

export async function recordHandoverProof(req, res, next) {
  try {
    const claim = await Claim.findById(req.params.id).populate('donationId');
    if (!claim) throw new AppError('Claim not found', 404, 'NOT_FOUND');

    const isClaimant = claim.claimantId.toString() === req.user._id.toString();
    const isDonor = claim.donationId?.donorId?.toString() === req.user._id.toString();
    if (!isClaimant && !isDonor && req.user.role !== 'admin') {
      throw new AppError('Not allowed to record handover for this claim', 403, 'FORBIDDEN');
    }

    const tempC = req.body.tempC !== undefined && req.body.tempC !== '' ? Number(req.body.tempC) : null;
    if (tempC !== null && (Number.isNaN(tempC) || tempC < -20 || tempC > 120)) {
      throw new AppError('Temperature must be between -20°C and 120°C', 400, 'VALIDATION_ERROR');
    }

    claim.handoverPhotoUrl = String(req.body.photoUrl || '');
    claim.handoverTempC = tempC;
    claim.handoverNotes = String(req.body.notes || '').slice(0, 300);
    claim.handoverVerifiedAt = new Date();
    if (claim.status === 'claimed') {
      claim.status = 'collected';
      claim.collectedAt = new Date();
    }
    await claim.save();

    const io = req.app.get('io');
    if (io) io.to(`claim:${claim._id}`).emit('claim:updated', claim);

    res.json({ claim });
  } catch (err) {
    next(err);
  }
}
