import mongoose from 'mongoose';
import { Router } from 'express';
import { Claim } from '../models/Claim.js';
import { Donation } from '../models/Donation.js';
import { Message } from '../models/Message.js';
import { Notification } from '../models/Notification.js';
import { User } from '../models/User.js';
import { requireAuth } from '../middleware/auth.js';
import { chatLimiter } from '../middleware/rateLimit.js';
import { validate } from '../middleware/validate.js';
import { itemMessageSchema, messageSchema } from '../validators/schemas.js';
import { AppError } from '../middleware/errorHandler.js';
import { notifyMessageRecipientByEmail } from '../services/chatEmailService.js';

const router = Router();

export function buildItemThreadKey(donationId, donorId, peerId) {
  return `${donationId}:${donorId}:${peerId}`;
}

async function resolveItemThread(donationId, user, requestedPeerId = '') {
  if (!mongoose.Types.ObjectId.isValid(donationId)) {
    throw new AppError('Invalid donation ID', 400, 'INVALID_ID');
  }
  const donation = await Donation.findById(donationId).populate('donorId', 'name orgName role');
  if (!donation) {
    throw new AppError('Donation not found', 404, 'NOT_FOUND');
  }

  const donorId = (donation.donorId?._id || donation.donorId).toString();
  const userId = user._id.toString();
  const isDonor = donorId === userId;

  let peerId = '';
  if (isDonor) {
    if (!requestedPeerId || !mongoose.Types.ObjectId.isValid(requestedPeerId)) {
      throw new AppError('Specify a valid participant to message on your donation', 400, 'PEER_REQUIRED');
    }
    if (requestedPeerId === donorId) {
      throw new AppError('You cannot start a private chat with yourself', 400, 'SELF_CHAT_NOT_ALLOWED');
    }
    const peerExists = await User.findById(requestedPeerId).select('name orgName role');
    if (!peerExists) {
      throw new AppError('Participant not found', 404, 'NOT_FOUND');
    }
    peerId = requestedPeerId;
    return {
      donation,
      donorId,
      peerId,
      recipientId: peerId,
      peer: peerExists,
      threadKey: buildItemThreadKey(donation._id.toString(), donorId, peerId)
    };
  }

  // Non-donor always talks privately 1-to-1 with the donor
  peerId = userId;
  return {
    donation,
    donorId,
    peerId,
    recipientId: donorId,
    peer: donation.donorId,
    threadKey: buildItemThreadKey(donation._id.toString(), donorId, peerId)
  };
}

// GET /api/chat/general — Community-wide chat across all authenticated roles
router.get('/general', requireAuth, async (_req, res, next) => {
  try {
    const messages = await Message.find({ channel: 'general' })
      .populate('senderId', 'name orgName role')
      .sort({ createdAt: 1 })
      .limit(150);
    res.json({ messages });
  } catch (err) {
    next(err);
  }
});

// POST /api/chat/general — Send a message to general community chat
router.post('/general', requireAuth, chatLimiter, validate(messageSchema), async (req, res, next) => {
  try {
    const msg = await Message.create({
      channel: 'general',
      senderId: req.user._id,
      text: req.body.text,
      quickReplyKey: req.body.quickReplyKey || ''
    });

    const populated = await msg.populate('senderId', 'name orgName role');
    const io = req.app.get('io');
    if (io) {
      io.to('chat:general').emit('chat:general:new', populated);
    }
    res.status(201).json({ message: populated });
  } catch (err) {
    next(err);
  }
});

// GET /api/chat/threads — List both per-item private threads AND claim threads for the current user
router.get('/threads', requireAuth, async (req, res, next) => {
  try {
    const userId = req.user._id;
    const userIdStr = userId.toString();

    // 1. Per-item private threads where user is sender or recipient
    const itemMessages = await Message.find({
      channel: 'item',
      $or: [{ senderId: userId }, { recipientId: userId }]
    })
      .populate('senderId', 'name orgName role')
      .populate('recipientId', 'name orgName role')
      .populate('donationId', 'areaName status items donorId')
      .sort({ createdAt: -1 })
      .limit(300);

    const threadMap = new Map();
    for (const msg of itemMessages) {
      const key = msg.threadKey;
      if (!key || threadMap.has(key)) continue;
      const isSender = (msg.senderId?._id || msg.senderId)?.toString() === userIdStr;
      const otherUser = isSender ? msg.recipientId : msg.senderId;
      const donation = msg.donationId;
      const parts = key.split(':');
      const peerId = parts[2] || (isSender ? msg.recipientId?._id : msg.senderId?._id)?.toString() || '';

      threadMap.set(key, {
        threadKey: key,
        donationId: donation?._id?.toString() || parts[0] || '',
        donationTitle: donation?.items?.[0]?.name || 'Surplus Donation',
        areaName: donation?.areaName || 'Lahore',
        donationStatus: donation?.status || 'available',
        peerId,
        otherUser: otherUser
          ? {
              _id: otherUser._id,
              name: otherUser.name,
              orgName: otherUser.orgName,
              role: otherUser.role
            }
          : null,
        lastMessage: {
          text: msg.text,
          createdAt: msg.createdAt,
          senderId: msg.senderId?._id || msg.senderId
        }
      });
    }

    // 2. Claim threads where user is claimant OR donor of the donation
    let claimFilter;
    if (req.user.role === 'admin') {
      claimFilter = {};
    } else if (req.user.role === 'donor') {
      const myDonations = await Donation.find({ donorId: userId }).select('_id').lean();
      const myDonationIds = myDonations.map((d) => d._id);
      claimFilter = { donationId: { $in: myDonationIds } };
    } else {
      claimFilter = { claimantId: userId };
    }

    const claims = await Claim.find(claimFilter)
      .populate({
        path: 'donationId',
        select: 'areaName status items donorId',
        populate: { path: 'donorId', select: 'name orgName role' }
      })
      .populate('claimantId', 'name orgName role')
      .sort({ createdAt: -1 })
      .limit(50);

    const claimThreads = claims.map((c) => {
      const d = c.donationId;
      return {
        _id: c._id,
        claimId: c._id,
        donationId: d?._id || c.donationId,
        title: d?.items?.[0]?.name || 'Surplus Food Package',
        status: c.status,
        donor: d?.donorId?.orgName || d?.donorId?.name || d?.areaName || 'Partner Kitchen',
        receiverName: c.claimantId?.orgName || c.claimantId?.name || 'Volunteer / NGO',
        areaName: d?.areaName || 'Lahore',
        createdAt: c.createdAt
      };
    });

    res.json({
      itemThreads: Array.from(threadMap.values()),
      claimThreads
    });
  } catch (err) {
    next(err);
  }
});

// GET /api/chat/items/:donationId — Fetch private 1-to-1 item thread messages
router.get('/items/:donationId', requireAuth, async (req, res, next) => {
  try {
    const requestedPeerId = String(req.query.peerId || '');
    const ctx = await resolveItemThread(req.params.donationId, req.user, requestedPeerId);

    const messages = await Message.find({
      channel: 'item',
      threadKey: ctx.threadKey
    })
      .populate('senderId', 'name orgName role')
      .sort({ createdAt: 1 })
      .limit(200);

    res.json({
      threadKey: ctx.threadKey,
      donationId: ctx.donation._id,
      donationTitle: ctx.donation.items?.[0]?.name || 'Surplus Donation',
      areaName: ctx.donation.areaName,
      peerId: ctx.peerId,
      peer: ctx.peer,
      messages
    });
  } catch (err) {
    next(err);
  }
});

// POST /api/chat/items/:donationId — Send private 1-to-1 item message
router.post(
  '/items/:donationId',
  requireAuth,
  chatLimiter,
  validate(itemMessageSchema),
  async (req, res, next) => {
    try {
      const ctx = await resolveItemThread(req.params.donationId, req.user, req.body.peerId);

      const msg = await Message.create({
        channel: 'item',
        donationId: ctx.donation._id,
        threadKey: ctx.threadKey,
        senderId: req.user._id,
        recipientId: ctx.recipientId,
        text: req.body.text,
        quickReplyKey: req.body.quickReplyKey || ''
      });

      const populated = await msg.populate('senderId', 'name orgName role');
      const senderLabel = req.user.orgName || req.user.name || 'SharePlate User';
      const itemLabel = ctx.donation.items?.[0]?.name || ctx.donation.areaName || 'an item';

      const notifLink = `/messages?tab=item&donationId=${ctx.donation._id}&peerId=${ctx.peerId}`;
      const notif = await Notification.create({
        userId: ctx.recipientId,
        type: 'new_message',
        title: 'New Item Message',
        message: `${senderLabel} messaged you about ${itemLabel}.`,
        link: notifLink
      });

      const io = req.app.get('io');
      if (io) {
        io.to(`item:${ctx.threadKey}`).emit('chat:item:new', populated);
        io.to(`user:${ctx.recipientId}`).emit('chat:item:new', populated);
        io.to(`user:${ctx.recipientId}`).emit('notification:new', notif);
      }

      notifyMessageRecipientByEmail({
        recipientId: ctx.recipientId,
        senderName: senderLabel,
        contextLabel: itemLabel,
        messageText: req.body.text,
        link: notifLink
      }).catch(() => {});

      res.status(201).json({
        message: populated,
        threadKey: ctx.threadKey,
        peerId: ctx.peerId
      });
    } catch (err) {
      next(err);
    }
  }
);

export default router;
