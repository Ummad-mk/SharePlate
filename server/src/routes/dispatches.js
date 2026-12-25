import { Router } from 'express';
import { z } from 'zod';
import { Dispatch } from '../models/Dispatch.js';
import { requireAuth } from '../middleware/auth.js';
import { requireRole } from '../middleware/requireRole.js';
import { validate } from '../middleware/validate.js';
import { AppError } from '../middleware/errorHandler.js';

const router = Router();

const ALLOWED_TRANSITIONS = {
  assigned: ['in_transit', 'delivered'],
  in_transit: ['delivered'],
  delivered: []
};

const statusSchema = z.object({
  status: z.enum(['assigned', 'in_transit', 'delivered'])
});

const locationSchema = z.object({
  lat: z.number().finite().min(-90).max(90),
  lng: z.number().finite().min(-180).max(180)
});

router.use(requireAuth, requireRole('volunteer', 'admin'), (req, _res, next) => {
  if (req.user.role !== 'admin' && !req.user.isVerified) {
    return next(new AppError('Your volunteer account must be verified to access dispatches', 403, 'NOT_VERIFIED'));
  }
  next();
});

router.get('/', async (req, res, next) => {
  try {
    const dispatches = await Dispatch.find({
      $or: [{ status: 'open' }, { volunteerId: req.user._id }]
    })
      .sort({ createdAt: -1 })
      .limit(50);
    res.json({ dispatches });
  } catch (err) {
    next(err);
  }
});

router.post('/:id/accept', async (req, res, next) => {
  try {
    const dispatch = await Dispatch.findOneAndUpdate(
      { _id: req.params.id, status: 'open', volunteerId: null },
      {
        $set: {
          volunteerId: req.user._id,
          volunteerName: req.user.name || req.user.orgName || 'Volunteer Rider',
          status: 'assigned'
        }
      },
      { returnDocument: 'after' }
    );
    if (!dispatch) {
      throw new AppError('Dispatch not found or already assigned', 409, 'DISPATCH_UNAVAILABLE');
    }

    const io = req.app.get('io');
    if (io) io.to(`user:${req.user._id}`).emit('dispatch:updated', dispatch);

    res.json({ dispatch });
  } catch (err) {
    next(err);
  }
});

router.patch('/:id/status', validate(statusSchema), async (req, res, next) => {
  try {
    const { status } = req.body;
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
    if (io && updated.claimId) {
      io.to(`claim:${updated.claimId}`).emit('dispatch:updated', updated);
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
