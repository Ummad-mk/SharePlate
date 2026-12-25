import { Router } from 'express';
import { RecurringSchedule } from '../models/RecurringSchedule.js';
import { requireAuth } from '../middleware/auth.js';
import { requireRole } from '../middleware/requireRole.js';
import { AppError } from '../middleware/errorHandler.js';
import { validate } from '../middleware/validate.js';
import { createScheduleSchema } from '../validators/schemas.js';

const router = Router();

router.use(requireAuth, requireRole('donor', 'admin'));

router.get('/mine', async (req, res, next) => {
  try {
    const schedules = await RecurringSchedule.find({ donorId: req.user._id }).sort({ createdAt: -1 });
    res.json({ schedules });
  } catch (err) {
    next(err);
  }
});

router.post('/', validate(createScheduleSchema), async (req, res, next) => {
  try {
    const {
      title,
      foodType = 'cooked',
      unit = 'meals',
      totalQty = 30,
      areaName = 'Gulberg III',
      address = 'Gulberg III, Lahore',
      cadence = 'daily',
      pickupHour = 22
    } = req.body;

    if (!title || String(title).trim().length < 3) {
      throw new AppError('Schedule title must be at least 3 characters', 400, 'VALIDATION_ERROR');
    }

    const schedule = await RecurringSchedule.create({
      donorId: req.user._id,
      title: String(title).trim(),
      foodType,
      unit,
      totalQty: Math.max(1, Number(totalQty) || 30),
      areaName,
      address,
      cadence,
      pickupHour: Math.min(23, Math.max(0, Number(pickupHour) || 22))
    });

    res.status(201).json({ schedule });
  } catch (err) {
    next(err);
  }
});

router.patch('/:id/toggle', async (req, res, next) => {
  try {
    const schedule = await RecurringSchedule.findOne({ _id: req.params.id, donorId: req.user._id });
    if (!schedule) throw new AppError('Schedule not found', 404, 'NOT_FOUND');
    schedule.active = !schedule.active;
    await schedule.save();
    res.json({ schedule });
  } catch (err) {
    next(err);
  }
});

router.delete('/:id', async (req, res, next) => {
  try {
    const deleted = await RecurringSchedule.findOneAndDelete({
      _id: req.params.id,
      donorId: req.user._id
    });
    if (!deleted) throw new AppError('Schedule not found', 404, 'NOT_FOUND');
    res.json({ ok: true });
  } catch (err) {
    next(err);
  }
});

export default router;
