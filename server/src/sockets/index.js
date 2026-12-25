import { Server } from 'socket.io';
import jwt from 'jsonwebtoken';
import { env } from '../config/env.js';
import { isAllowedOrigin } from '../app.js';
import { Claim } from '../models/Claim.js';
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
    }

    socket.on('join:claim', async (claimId) => {
      if (!socket.userId || !claimId) return;
      try {
        const claim = await Claim.findById(claimId).populate('donationId', 'donorId');
        if (!claim) return;
        const isParticipant =
          claim.claimantId.toString() === socket.userId ||
          claim.donationId?.donorId?.toString() === socket.userId;
        if (isParticipant) {
          socket.join(`claim:${claimId}`);
        }
      } catch {
        // ignore invalid claimId
      }
    });
  });

  return io;
}
