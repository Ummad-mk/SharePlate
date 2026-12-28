import crypto from 'node:crypto';
import { Claim } from '../models/Claim.js';
import { Dispatch } from '../models/Dispatch.js';
import { Donation } from '../models/Donation.js';
import { Report } from '../models/Report.js';
import { User } from '../models/User.js';
import { AppError } from '../middleware/errorHandler.js';
import { createAtomicClaim } from '../services/claimService.js';
import { recomputeDonationStatus } from '../services/statusService.js';
import { logSecurityEvent } from '../utils/auditLog.js';

function toPublicClaim(claim) {
  const obj = claim?.toObject ? claim.toObject() : { ...claim };
  delete obj.pickupCode;
  return obj;
}

async function canAccessOrgClaim(user, claim) {
  if (!user || !claim) return false;
  if (claim.claimantId.toString() === user._id.toString()) return true;
  if (!user.orgDomain) return false;
  const claimant = await User.findById(claim.claimantId).select('orgDomain').lean();
  return Boolean(claimant?.orgDomain && claimant.orgDomain === user.orgDomain);
}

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
    let claimantFilter = req.user._id;
    if (req.user.orgDomain) {
      const members = await User.find({ orgDomain: req.user.orgDomain }).select('_id').lean();
      claimantFilter = { $in: members.map((m) => m._id) };
    }
    const claims = await Claim.find({ claimantId: claimantFilter })
      .select('+pickupCode')
      .populate('donationId')
      .sort({ createdAt: -1 });
    res.json({ claims });
  } catch (err) {
    next(err);
  }
}

export async function markCollected(req, res, next) {
  try {
    const existing = await Claim.findById(req.params.id);
    if (!existing) throw new AppError('Claim not found', 404, 'NOT_FOUND');
    if (!(await canAccessOrgClaim(req.user, existing))) {
      throw new AppError('Only the claimant can mark collected', 403, 'FORBIDDEN');
    }

    const claim = await Claim.findOneAndUpdate(
      { _id: req.params.id, status: 'claimed' },
      { $set: { status: 'collected', collectedAt: new Date() } },
      { returnDocument: 'after' }
    );
    if (!claim) {
      throw new AppError('Claim cannot be marked collected in its current state', 409, 'INVALID_STATE');
    }

    const io = req.app.get('io');
    if (io) {
      const publicClaim = toPublicClaim(claim);
      io.to(`claim:${claim._id}`).emit('claim:updated', publicClaim);
      io.to(`user:${claim.claimantId}`).emit('claim:updated', publicClaim);
    }

    res.json({ claim: toPublicClaim(claim) });
  } catch (err) {
    next(err);
  }
}

export async function confirmPickup(req, res, next) {
  try {
    const claim = await Claim.findById(req.params.id).select('+pickupCode').populate('donationId');
    if (!claim) throw new AppError('Claim not found', 404, 'NOT_FOUND');

    const donation = claim.donationId;
    if (!donation) throw new AppError('Associated donation not found', 404, 'NOT_FOUND');
    if (
      donation.donorId.toString() !== req.user._id.toString() &&
      req.user.role !== 'admin'
    ) {
      throw new AppError('Only the donor can confirm pickup', 403, 'FORBIDDEN');
    }
    if (!['claimed', 'collected'].includes(claim.status)) {
      throw new AppError('Claim cannot be confirmed in its current state', 409, 'INVALID_STATE');
    }

    const now = new Date();
    if (claim.codeLockedUntil && claim.codeLockedUntil > now) {
      throw new AppError('Too many failed code attempts. Try again in 10 minutes.', 429, 'CODE_LOCKED');
    }
    if (claim.codeLockedUntil && claim.codeLockedUntil <= now) {
      await Claim.updateOne(
        { _id: claim._id, codeLockedUntil: { $lte: now } },
        { $set: { failedCodeAttempts: 0, codeLockedUntil: null } }
      );
      claim.failedCodeAttempts = 0;
      claim.codeLockedUntil = null;
    }

    const submitted = Buffer.from(String(req.body.code || ''), 'utf8');
    const expected = Buffer.from(String(claim.pickupCode || ''), 'utf8');
    const codeMatches =
      submitted.length === expected.length &&
      expected.length > 0 &&
      crypto.timingSafeEqual(submitted, expected);

    if (!codeMatches) {
      const updated = await Claim.findOneAndUpdate(
        {
          _id: claim._id,
          status: { $in: ['claimed', 'collected'] },
          failedCodeAttempts: { $lt: 5 },
          $or: [{ codeLockedUntil: null }, { codeLockedUntil: { $lte: now } }]
        },
        { $inc: { failedCodeAttempts: 1 } },
        { returnDocument: 'after' }
      );
      if (!updated) {
        throw new AppError('Too many failed code attempts. Try again in 10 minutes.', 429, 'CODE_LOCKED');
      }
      if (updated.failedCodeAttempts >= 5) {
        await Claim.updateOne(
          { _id: claim._id, failedCodeAttempts: { $gte: 5 } },
          { $set: { codeLockedUntil: new Date(Date.now() + 10 * 60 * 1000) } }
        );
        logSecurityEvent('claim.pickup_code_locked', req, { claimId: claim._id.toString() });
      }
      throw new AppError('Incorrect pickup code', 400, 'INVALID_CODE');
    }

    const confirmed = await Claim.findOneAndUpdate(
      { _id: claim._id, status: { $in: ['claimed', 'collected'] } },
      {
        $set: {
          status: 'picked_up',
          confirmedAt: now,
          confirmedBy: 'donor',
          failedCodeAttempts: 0,
          codeLockedUntil: null
        }
      },
      { returnDocument: 'after' }
    );
    if (!confirmed) {
      throw new AppError('Claim cannot be confirmed in its current state', 409, 'INVALID_STATE');
    }

    await recomputeDonationStatus(donation);

    await Dispatch.updateMany(
      { claimId: confirmed._id, status: { $in: ['open', 'assigned', 'en_route'] } },
      { $set: { status: 'delivered' } }
    ).catch(() => {});

    const io = req.app.get('io');
    if (io) {
      const publicClaim = toPublicClaim(confirmed);
      io.to(`claim:${confirmed._id}`).emit('claim:updated', publicClaim);
      io.to(`user:${confirmed.claimantId}`).emit('claim:updated', publicClaim);
    }

    res.json({ claim: toPublicClaim(confirmed) });
  } catch (err) {
    next(err);
  }
}

export async function cancelClaim(req, res, next) {
  try {
    const existing = await Claim.findById(req.params.id);
    if (!existing) throw new AppError('Claim not found', 404, 'NOT_FOUND');
    if (!(await canAccessOrgClaim(req.user, existing))) {
      throw new AppError('Only the claimant can cancel this claim', 403, 'FORBIDDEN');
    }

    const previousStatus = existing.status;
    const claim = await Claim.findOneAndUpdate(
      { _id: req.params.id, status: { $in: ['claimed', 'collected'] } },
      { $set: { status: 'cancelled' } },
      { returnDocument: 'after' }
    );
    if (!claim) {
      throw new AppError('Claim cannot be cancelled in its current state', 409, 'INVALID_STATE');
    }

    // Return claimed quantities back to donation items (roll back claim status on failure)
    const incUpdate = {};
    const arrayFilters = [];
    claim.lines.forEach((l, idx) => {
      incUpdate[`items.$[item${idx}].remainingQty`] = l.qty;
      arrayFilters.push({ [`item${idx}._id`]: l.itemId });
    });
    try {
      await Donation.updateOne({ _id: claim.donationId }, { $inc: incUpdate }, { arrayFilters });
    } catch (restoreErr) {
      await Claim.updateOne({ _id: claim._id, status: 'cancelled' }, { $set: { status: previousStatus } }).catch(() => {});
      throw restoreErr;
    }

    const existingDonation = await Donation.findById(claim.donationId);
    const donation = existingDonation ? await recomputeDonationStatus(existingDonation) : null;

    await Dispatch.updateMany(
      { claimId: claim._id, status: { $in: ['open', 'assigned', 'en_route'] } },
      { $set: { status: 'cancelled' } }
    ).catch(() => {});

    const io = req.app.get('io');
    if (io) {
      const publicClaim = toPublicClaim(claim);
      io.to(`claim:${claim._id}`).emit('claim:updated', publicClaim);
      io.to(`user:${claim.claimantId}`).emit('claim:updated', publicClaim);
      if (donation) {
        const publicCopy = donation.toObject();
        delete publicCopy.address;
        delete publicCopy.location;
        io.to('browse').emit('donation:updated', publicCopy);
      }
    }

    res.json({ claim: toPublicClaim(claim), donation });
  } catch (err) {
    next(err);
  }
}

export async function reportClaim(req, res, next) {
  try {
    const claim = await Claim.findById(req.params.id).select('+pickupCode').populate('donationId');
    if (!claim) throw new AppError('Claim not found', 404, 'NOT_FOUND');

    if (!claim.donationId) throw new AppError('Associated donation not found', 404, 'NOT_FOUND');
    const isClaimant = await canAccessOrgClaim(req.user, claim);
    const isDonor = claim.donationId.donorId.toString() === req.user._id.toString();
    if (!isClaimant && !isDonor && req.user.role !== 'admin') {
      throw new AppError('Not allowed to report this claim', 403, 'FORBIDDEN');
    }
    if (['cancelled', 'timed_out'].includes(claim.status)) {
      throw new AppError('Claim cannot be reported in its current state', 409, 'INVALID_STATE');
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
    if (io) io.to(`claim:${claim._id}`).emit('claim:updated', toPublicClaim(claim));

    res.status(201).json({ report, claim: toPublicClaim(claim) });
  } catch (err) {
    next(err);
  }
}

export async function recordHandoverProof(req, res, next) {
  try {
    const claim = await Claim.findById(req.params.id).select('+pickupCode').populate('donationId');
    if (!claim) throw new AppError('Claim not found', 404, 'NOT_FOUND');

    if (!claim.donationId) throw new AppError('Associated donation not found', 404, 'NOT_FOUND');
    const isClaimant = await canAccessOrgClaim(req.user, claim);
    const isDonor = claim.donationId.donorId.toString() === req.user._id.toString();
    if (!isClaimant && !isDonor && req.user.role !== 'admin') {
      throw new AppError('Not allowed to record handover for this claim', 403, 'FORBIDDEN');
    }
    if (!['claimed', 'collected'].includes(claim.status)) {
      throw new AppError('Handover proof cannot be recorded in this state', 409, 'INVALID_STATE');
    }

    const rawTemp = req.body.tempC;
    const tempC =
      rawTemp !== undefined && rawTemp !== null && rawTemp !== '' ? Number(rawTemp) : null;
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
    if (io) io.to(`claim:${claim._id}`).emit('claim:updated', toPublicClaim(claim));

    res.json({ claim: isClaimant ? claim : toPublicClaim(claim) });
  } catch (err) {
    next(err);
  }
}
