import { Router } from 'express';
import { Claim } from '../models/Claim.js';
import { Message } from '../models/Message.js';
import { Notification } from '../models/Notification.js';
import { requireAuth } from '../middleware/auth.js';
import { chatLimiter } from '../middleware/rateLimit.js';
import { validate } from '../middleware/validate.js';
import { messageSchema } from '../validators/schemas.js';
import { AppError } from '../middleware/errorHandler.js';
import { notifyMessageRecipientByEmail } from '../services/chatEmailService.js';

const router = Router({ mergeParams: true });

async function assertParticipant(claimId, user) {
  const claim = await Claim.findById(claimId).populate('donationId');
  if (!claim) throw new AppError('Claim not found', 404, 'NOT_FOUND');

  const isClaimant = claim.claimantId.toString() === user._id.toString();
  const isDonor = claim.donationId?.donorId?.toString() === user._id.toString();
  const isAdminDisputed = user.role === 'admin' && claim.reportedFlag;

  if (!isClaimant && !isDonor && !isAdminDisputed) {
    throw new AppError('Access denied to claim chat', 403, 'FORBIDDEN');
  }
  return claim;
}

router.get('/', requireAuth, async (req, res, next) => {
  try {
    const claim = await assertParticipant(req.params.id, req.user);
    const messages = await Message.find({ claimId: claim._id })
      .populate('senderId', 'name orgName role')
      .sort({ createdAt: 1 });
    res.json({ messages, readOnly: claim.status === 'picked_up' || claim.status === 'cancelled' });
  } catch (err) {
    next(err);
  }
});

router.post('/', requireAuth, chatLimiter, validate(messageSchema), async (req, res, next) => {
  try {
    const claim = await assertParticipant(req.params.id, req.user);
    if (['picked_up', 'cancelled', 'timed_out'].includes(claim.status)) {
      throw new AppError('Chat is read-only after pickup or cancellation', 409, 'CHAT_READ_ONLY');
    }

    const msg = await Message.create({
      claimId: claim._id,
      senderId: req.user._id,
      text: req.body.text,
      quickReplyKey: req.body.quickReplyKey || ''
    });

    const populated = await msg.populate('senderId', 'name orgName role');
    const donorId = claim.donationId?.donorId?.toString();
    const claimantId = claim.claimantId?.toString();
    const recipientId = req.user._id.toString() === donorId ? claimantId : donorId;
    const senderLabel = req.user.orgName || req.user.name || 'SharePlate User';
    const itemLabel = claim.donationId?.items?.[0]?.name || claim.donationId?.areaName || 'your claim';
    const notifLink = `/messages?tab=claim&claimId=${claim._id}`;

    const io = req.app.get('io');
    if (io) {
      io.to(`claim:${claim._id}`).emit('message:new', populated);
    }

    if (recipientId) {
      const notif = await Notification.create({
        userId: recipientId,
        type: 'new_message',
        title: 'New Claim Message',
        message: `${senderLabel} messaged you about ${itemLabel}.`,
        link: notifLink
      });
      if (io) {
        io.to(`user:${recipientId}`).emit('notification:new', notif);
      }
      notifyMessageRecipientByEmail({
        recipientId,
        senderName: senderLabel,
        contextLabel: itemLabel,
        messageText: req.body.text,
        link: notifLink
      }).catch(() => {});
    }

    res.status(201).json({ message: populated });
  } catch (err) {
    next(err);
  }
});

export default router;
