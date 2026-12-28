import crypto from 'node:crypto';
import { Router } from 'express';
import { z } from 'zod';
import { Claim } from '../models/Claim.js';
import { Dispatch } from '../models/Dispatch.js';
import { Donation } from '../models/Donation.js';
import { Notification } from '../models/Notification.js';
import { requireAuth } from '../middleware/auth.js';
import { requireRole } from '../middleware/requireRole.js';
import { validate } from '../middleware/validate.js';
import { AppError } from '../middleware/errorHandler.js';
import { recomputeDonationStatus } from '../services/statusService.js';

const router = Router();

const ALLOWED_TRANSITIONS = {
  assigned: ['in_transit', 'delivered'],
  in_transit: ['delivered'],
  delivered: []
};

const statusSchema = z.object({
  status: z.enum(['assigned', 'in_transit', 'delivered']),
  code: z.string().trim().optional()
});

const locationSchema = z.object({
  lat: z.number().finite().min(-90).max(90),
  lng: z.number().finite().min(-180).max(180)
});

router.use(requireAuth, requireRole('volunteer', 'admin'));

async function notifyParty(io, { userId, type, title, message, link }) {
  if (!userId) return;
  const notif = await Notification.create({ userId, type, title, message, link });
  if (io) {
    io.to(`user:${userId}`).emit('notification:new', notif);
  }
}

router.get('/', async (req, res, next) => {
  try {
    const dispatches = await Dispatch.find({
      $or: [
        { status: 'open', declinedBy: { $ne: req.user._id } },
        { volunteerId: req.user._id }
      ]
    })
      .sort({ createdAt: -1 })
      .limit(50);
    res.json({ dispatches });
  } catch (err) {
    next(err);
  }
});

router.post('/:id/decline', async (req, res, next) => {
  try {
    const dispatch = await Dispatch.findOneAndUpdate(
      { _id: req.params.id, status: 'open' },
      { $addToSet: { declinedBy: req.user._id } },
      { returnDocument: 'after' }
    );
    if (!dispatch) {
      throw new AppError('Dispatch not found or no longer open', 404, 'NOT_FOUND');
    }
    res.json({ ok: true, dispatchId: dispatch._id });
  } catch (err) {
    next(err);
  }
});

router.post('/:id/accept', async (req, res, next) => {
  try {
    const riderName = req.user.name || req.user.orgName || 'Volunteer Rider';
    const dispatch = await Dispatch.findOneAndUpdate(
      { _id: req.params.id, status: 'open', volunteerId: null },
      {
        $set: {
          volunteerId: req.user._id,
          volunteerName: riderName,
          status: 'assigned'
        }
      },
      { returnDocument: 'after' }
    );
    if (!dispatch) {
      throw new AppError('Dispatch not found or already assigned', 409, 'DISPATCH_UNAVAILABLE');
    }

    const io = req.app.get('io');
    if (io) {
      io.to(`user:${req.user._id}`).emit('dispatch:updated', dispatch);
      io.to('browse').emit('dispatch:updated', dispatch);
      if (dispatch.claimId) io.to(`claim:${dispatch.claimId}`).emit('dispatch:updated', dispatch);
    }

    // Notify donor and shelter that a volunteer rider accepted the rescue
    try {
      const [donation, claim] = await Promise.all([
        dispatch.donationId ? Donation.findById(dispatch.donationId).select('donorId areaName').lean() : null,
        dispatch.claimId ? Claim.findById(dispatch.claimId).select('claimantId').lean() : null
      ]);
      if (donation?.donorId) {
        await notifyParty(io, {
          userId: donation.donorId,
          type: 'dispatch_assigned',
          title: 'Rider Assigned for Pickup',
          message: `${riderName} accepted the pickup for ${dispatch.title} (${dispatch.pickupAddress}).`,
          link: '/donor/track'
        });
      }
      if (claim?.claimantId && claim.claimantId.toString() !== req.user._id.toString()) {
        await notifyParty(io, {
          userId: claim.claimantId,
          type: 'dispatch_assigned',
          title: 'Rider On The Way',
          message: `${riderName} accepted delivery of ${dispatch.title} to ${dispatch.dropoffAddress}.`,
          link: '/receiver/claims'
        });
      }
    } catch {
      // non-fatal notification failure
    }

    res.json({ dispatch });
  } catch (err) {
    next(err);
  }
});

router.patch('/:id/status', validate(statusSchema), async (req, res, next) => {
  try {
    const { status, code } = req.body;
    const existing = await Dispatch.findById(req.params.id);
    if (!existing) throw new AppError('Dispatch not found', 404, 'NOT_FOUND');

    const isOwner = existing.volunteerId?.toString() === req.user._id.toString();
    if (!isOwner && req.user.role !== 'admin') {
      throw new AppError('Not allowed to update this dispatch', 403, 'FORBIDDEN');
    }
    const allowed = ALLOWED_TRANSITIONS[existing.status] || [];
    if (status !== existing.status && !allowed.includes(status)) {
      throw new AppError(`Cannot transition dispatch from ${existing.status} to ${status}`, 409, 'INVALID_TRANSITION');
    }

    // Verify 4-digit handover OTP when confirming delivery if claim has one and code was supplied
    let claimDoc = null;
    if (existing.claimId) {
      claimDoc = await Claim.findById(existing.claimId).select('+pickupCode');
    }
    if (status === 'delivered' && code && claimDoc?.pickupCode) {
      const submitted = Buffer.from(String(code), 'utf8');
      const expected = Buffer.from(String(claimDoc.pickupCode), 'utf8');
      const matches = submitted.length === expected.length && crypto.timingSafeEqual(submitted, expected);
      if (!matches) {
        throw new AppError('Incorrect 4-digit handover OTP code', 400, 'INVALID_CODE');
      }
    }

    const allowedFrom = Object.entries(ALLOWED_TRANSITIONS)
      .filter(([from, targets]) => from === status || targets.includes(status))
      .map(([from]) => from);
    const updated = await Dispatch.findOneAndUpdate(
      {
        _id: req.params.id,
        status: { $in: allowedFrom },
        ...(req.user.role === 'admin' ? {} : { volunteerId: req.user._id })
      },
      { $set: { status } },
      { returnDocument: 'after' }
    );
    if (!updated) {
      throw new AppError(`Cannot transition dispatch from ${existing.status} to ${status}`, 409, 'INVALID_TRANSITION');
    }

    const io = req.app.get('io');
    const riderName = updated.volunteerName || req.user.name || 'Volunteer Rider';

    // Sync Claim + Donation status and notify donor & shelter
    try {
      const donation = updated.donationId ? await Donation.findById(updated.donationId) : null;

      if (status === 'in_transit') {
        if (claimDoc && claimDoc.status === 'claimed') {
          claimDoc.status = 'collected';
          claimDoc.collectedAt = new Date();
          await claimDoc.save();
        }
        if (donation?.donorId) {
          await notifyParty(io, {
            userId: donation.donorId,
            type: 'dispatch_picked_up',
            title: 'Food Picked Up',
            message: `${riderName} picked up ${updated.title} and is delivering to ${updated.dropoffAddress}.`,
            link: '/donor/track'
          });
        }
        if (claimDoc?.claimantId) {
          await notifyParty(io, {
            userId: claimDoc.claimantId,
            type: 'dispatch_picked_up',
            title: 'Delivery In Transit',
            message: `${riderName} picked up ${updated.title} and is heading to you now.`,
            link: '/receiver/claims'
          });
        }
      } else if (status === 'delivered') {
        if (claimDoc && ['claimed', 'collected'].includes(claimDoc.status)) {
          claimDoc.status = 'picked_up';
          claimDoc.confirmedAt = new Date();
          claimDoc.confirmedBy = 'volunteer';
          await claimDoc.save();
          if (donation) {
            await recomputeDonationStatus(donation);
          }
        }
        if (donation?.donorId) {
          await notifyParty(io, {
            userId: donation.donorId,
            type: 'rescue_completed',
            title: 'Rescue Delivered & Confirmed',
            message: `${updated.title} was delivered to ${updated.dropoffAddress} and confirmed.`,
            link: '/donor/dashboard'
          });
        }
        if (claimDoc?.claimantId) {
          await notifyParty(io, {
            userId: claimDoc.claimantId,
            type: 'rescue_completed',
            title: 'Delivery Confirmed',
            message: `${updated.title} has been marked delivered by ${riderName}.`,
            link: '/receiver/claims'
          });
        }
      }
    } catch {
      // non-fatal sync/notification failure
    }

    if (io) {
      if (updated.claimId) io.to(`claim:${updated.claimId}`).emit('dispatch:updated', updated);
      io.to(`user:${req.user._id}`).emit('dispatch:updated', updated);
      io.to('browse').emit('dispatch:updated', updated);
    }

    res.json({ dispatch: updated });
  } catch (err) {
    next(err);
  }
});

router.patch('/:id/location', validate(locationSchema), async (req, res, next) => {
  try {
    const { lat, lng } = req.body;
    const filter =
      req.user.role === 'admin'
        ? { _id: req.params.id }
        : { _id: req.params.id, volunteerId: req.user._id };

    const dispatch = await Dispatch.findOneAndUpdate(
      filter,
      {
        $set: {
          riderLocation: { lat, lng, updatedAt: new Date() }
        }
      },
      { returnDocument: 'after' }
    );
    if (!dispatch) throw new AppError('Dispatch not found or not assigned to you', 404, 'NOT_FOUND');

    const io = req.app.get('io');
    if (io && dispatch.claimId) {
      io.to(`claim:${dispatch.claimId}`).emit('rider:location', {
        dispatchId: dispatch._id.toString(),
        donationId: dispatch.donationId?.toString(),
        lat,
        lng,
        updatedAt: dispatch.riderLocation.updatedAt
      });
    }

    res.json({ dispatch });
  } catch (err) {
    next(err);
  }
});

export default router;
