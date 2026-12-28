import { Router } from 'express';
import { z } from 'zod';
import { Story } from '../models/Story.js';
import { requireAuth } from '../middleware/auth.js';
import { validate } from '../middleware/validate.js';
import { AppError } from '../middleware/errorHandler.js';

const router = Router();

const createStorySchema = z.object({
  quote: z
    .string()
    .trim()
    .min(15, 'Story must be at least 15 characters.')
    .max(500, 'Story must be 500 characters or fewer.'),
  roleLabel: z.string().trim().max(80).optional(),
  areaName: z.string().trim().max(80).optional()
});

router.get('/', async (_req, res, next) => {
  try {
    const stories = await Story.find().sort({ createdAt: -1 }).limit(20).lean();
    res.json({ stories });
  } catch (err) {
    next(err);
  }
});

router.post('/', requireAuth, validate(createStorySchema), async (req, res, next) => {
  try {
    const { quote, roleLabel, areaName } = req.body;
    const defaultRole =
      req.user.orgName ||
      (req.user.role === 'donor'
        ? 'Food Donor'
        : req.user.role === 'admin'
          ? 'SharePlate Team'
          : 'Volunteer & Shelter Partner');

    const story = await Story.create({
      authorId: req.user._id,
      authorName: req.user.name || req.user.orgName || 'Community Member',
      authorRole: roleLabel || defaultRole,
      areaName: areaName || 'Lahore',
      quote,
      avatar: req.user.avatar || '',
      verified: Boolean(req.user.isVerified)
    });

    res.status(201).json({ story });
  } catch (err) {
    next(err);
  }
});

router.delete('/:id', requireAuth, async (req, res, next) => {
  try {
    const story = await Story.findById(req.params.id);
    if (!story) {
      throw new AppError('Story not found', 404, 'NOT_FOUND');
    }
    const isAuthor = story.authorId.toString() === req.user._id.toString();
    if (!isAuthor && req.user.role !== 'admin') {
      throw new AppError('Not allowed to delete this story', 403, 'FORBIDDEN');
    }
    await Story.deleteOne({ _id: story._id });
    res.json({ ok: true });
  } catch (err) {
    next(err);
  }
});

export default router;
