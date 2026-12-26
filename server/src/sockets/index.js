import { Server } from 'socket.io';
import jwt from 'jsonwebtoken';
import mongoose from 'mongoose';
import { env } from '../config/env.js';
import { isAllowedOrigin } from '../app.js';
import { Claim } from '../models/Claim.js';
import { Donation } from '../models/Donation.js';
import { User } from '../models/User.js';

export function initSockets(httpServer, app) {
  const io = new Server(httpServer, {
    cors: {
      origin(origin, callback) {
        return callback(null, isAllowedOrigin(origin));
      },
      credentials: true
    }
  });

  app.set('io', io);

  io.use(async (socket, next) => {
    try {
      const token = socket.handshake.auth?.token;
      if (token) {
        const payload = jwt.verify(token, env.jwtSecret, { algorithms: ['HS256'] });
        const user = await User.findById(payload.sub).select('role emailVerified tokenVersion');
        if (
          user &&
          (payload.tokenVersion ?? 0) === (user.tokenVersion ?? 0) &&
          !(env.requireEmailVerification && user.emailVerified === false)
        ) {
          socket.userId = user._id.toString();
          socket.userRole = user.role;
        }
      }
    } catch {
      // Allow anonymous browse room connection even without valid JWT
    }
    next();
  });

  io.on('connection', (socket) => {
    socket.join('browse');
    if (socket.userId) {
      socket.join(`user:${socket.userId}`);
      socket.join('chat:general');
    }

    socket.on('join:claim', async (claimId) => {
      if (!socket.userId || !claimId) return;
      try {
        const claim = await Claim.findById(claimId).populate('donationId', 'donorId');
        if (!claim) return;
        const isParticipant =
          claim.claimantId.toString() === socket.userId ||
          claim.donationId?.donorId?.toString() === socket.userId ||
          socket.userRole === 'admin';
        if (isParticipant) {
          socket.join(`claim:${claimId}`);
        }
      } catch {
        // ignore invalid claimId
      }
    });

    socket.on('join:item', async ({ donationId, peerId } = {}) => {
      if (!socket.userId || !donationId || !mongoose.Types.ObjectId.isValid(donationId)) return;
      try {
        const donation = await Donation.findById(donationId).select('donorId');
        if (!donation) return;
        const donorId = donation.donorId.toString();
        const isDonor = donorId === socket.userId;
        const resolvedPeerId = isDonor ? String(peerId || '') : socket.userId;
        if (!resolvedPeerId || !mongoose.Types.ObjectId.isValid(resolvedPeerId)) return;
        if (isDonor || resolvedPeerId === socket.userId) {
          socket.join(`item:${donationId}:${donorId}:${resolvedPeerId}`);
        }
      } catch {
        // ignore invalid donationId
      }
    });
  });

  return io;
}
