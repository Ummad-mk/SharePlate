import { Router } from 'express';
import { Notification } from '../models/Notification.js';
import { User } from '../models/User.js';
import { requireAuth } from '../middleware/auth.js';
import { validate } from '../middleware/validate.js';
import { pushSubscribeSchema } from '../validators/schemas.js';

const router = Router();

router.get('/', requireAuth, async (req, res, next) => {
  try {
    const notifications = await Notification.find({ userId: req.user._id })
      .sort({ createdAt: -1 })
      .limit(50);
    res.json({ notifications });
  } catch (err) {
    next(err);
  }
});

router.patch('/read', requireAuth, async (req, res, next) => {
  try {
    await Notification.updateMany({ userId: req.user._id, isRead: false }, { $set: { isRead: true } });
    res.json({ ok: true });
  } catch (err) {
    next(err);
  }
});

router.post('/subscribe', requireAuth, validate(pushSubscribeSchema), async (req, res, next) => {
  try {
    const { subscription } = req.body;
    await User.findByIdAndUpdate(req.user._id, {
      $set: {
        pushEnabled: true,
        pushSubscription: {
          endpoint: subscription.endpoint,
          keys: {
            p256dh: subscription.keys.p256dh,
            auth: subscription.keys.auth
          }
        }
      }
    });
    res.json({ ok: true, pushEnabled: true });
  } catch (err) {
    next(err);
  }
});

router.delete('/subscribe', requireAuth, async (req, res, next) => {
  try {
    await User.findByIdAndUpdate(req.user._id, {
      $set: {
        pushEnabled: false,
        pushSubscription: { endpoint: '', keys: { p256dh: '', auth: '' } }
      }
    });
    res.json({ ok: true, pushEnabled: false });
  } catch (err) {
    next(err);
  }
});

export default router;
