import { Router } from 'express';
import { Dispatch } from '../models/Dispatch.js';
import { requireAuth } from '../middleware/auth.js';
import { AppError } from '../middleware/errorHandler.js';

const router = Router();

router.get('/', requireAuth, async (req, res, next) => {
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

router.post('/:id/accept', requireAuth, async (req, res, next) => {
  try {
    const dispatch = await Dispatch.findByIdAndUpdate(
      req.params.id,
      {
        $set: {
          volunteerId: req.user._id,
          volunteerName: req.user.name || req.user.orgName || 'Volunteer Rider',
          status: 'assigned'
        }
      },
      { new: true }
    );
    if (!dispatch) throw new AppError('Dispatch not found', 404, 'NOT_FOUND');

    const io = req.app.get('io');
    if (io) io.to('browse').emit('dispatch:updated', dispatch);

    res.json({ dispatch });
  } catch (err) {
    next(err);
  }
});

router.patch('/:id/status', requireAuth, async (req, res, next) => {
  try {
    const { status } = req.body;
    if (!['assigned', 'in_transit', 'delivered'].includes(status)) {
      throw new AppError('Invalid dispatch status', 400, 'VALIDATION_ERROR');
    }
    const dispatch = await Dispatch.findByIdAndUpdate(
      req.params.id,
      { $set: { status } },
      { new: true }
    );
    if (!dispatch) throw new AppError('Dispatch not found', 404, 'NOT_FOUND');

    const io = req.app.get('io');
    if (io) io.to('browse').emit('dispatch:updated', dispatch);

    res.json({ dispatch });
  } catch (err) {
    next(err);
  }
});

router.patch('/:id/location', requireAuth, async (req, res, next) => {
  try {
    const lat = Number(req.body?.lat);
    const lng = Number(req.body?.lng);
    if (Number.isNaN(lat) || Number.isNaN(lng)) {
      throw new AppError('Valid lat and lng are required', 400, 'VALIDATION_ERROR');
    }
    const dispatch = await Dispatch.findByIdAndUpdate(
      req.params.id,
      {
        $set: {
          riderLocation: { lat, lng, updatedAt: new Date() }
        }
      },
      { new: true }
    );
    if (!dispatch) throw new AppError('Dispatch not found', 404, 'NOT_FOUND');

    const io = req.app.get('io');
    if (io) {
      io.to('browse').emit('rider:location', {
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
