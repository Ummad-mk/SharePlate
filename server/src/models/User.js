import mongoose from 'mongoose';

const geoPointSchema = new mongoose.Schema(
  {
    type: { type: String, enum: ['Point'], default: 'Point' },
    coordinates: { type: [Number], default: [74.3587, 31.5204] } // [lng, lat]
  },
  { _id: false }
);

const otpSchema = new mongoose.Schema(
  {
    codeHash: { type: String, default: '' },
    tokenHash: { type: String, default: '' },
    expiresAt: { type: Date, default: null },
    sentAt: { type: Date, default: null },
    attempts: { type: Number, default: 0 }
  },
  { _id: false }
);

const userSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true },
    email: { type: String, required: true, unique: true, lowercase: true, trim: true },
    passwordHash: { type: String, default: '' },
    authProvider: { type: String, enum: ['local', 'google'], default: 'local' },
    googleId: { type: String, default: '', index: true },
    avatar: { type: String, default: '' },
    role: { type: String, enum: ['donor', 'volunteer', 'admin'], required: true, default: 'donor' },
    accountType: { type: String, enum: ['', 'donor', 'receiver', 'volunteer', 'admin'], default: '' },
    phone: { type: String, trim: true, default: '' },
    orgName: { type: String, trim: true, default: '' },
    orgDomain: { type: String, trim: true, lowercase: true, default: '', index: true },
    isVerified: { type: Boolean, default: false },
    // Defaults to true so accounts created before email verification existed keep working.
    emailVerified: { type: Boolean, default: true },
    emailVerification: { type: otpSchema, select: false },
    passwordReset: { type: otpSchema, select: false },
    tokenVersion: { type: Number, default: 0 },
    termsAcceptedAt: { type: Date, default: null },
    baseLocation: { type: geoPointSchema, default: () => ({ type: 'Point', coordinates: [74.3587, 31.5204] }) },
    radiusKm: { type: Number, default: 5, min: 1, max: 80 },
    preferences: {
      foodTypes: { type: [String], default: [] },
      minQty: { type: Number, default: 0, min: 0 },
      quietHours: {
        start: { type: String, default: '' },
        end: { type: String, default: '' }
      },
      emailAlerts: { type: Boolean, default: false }
    },
    nickname: { type: String, trim: true, default: '' },
    showOnLeaderboard: { type: Boolean, default: true },
    pushEnabled: { type: Boolean, default: false },
    pushSubscription: {
      endpoint: { type: String, default: '' },
      keys: {
        p256dh: { type: String, default: '' },
        auth: { type: String, default: '' }
      }
    }
  },
  { timestamps: true }
);

userSchema.index({ baseLocation: '2dsphere' });
userSchema.index({ role: 1, isVerified: 1 });

export const User = mongoose.model('User', userSchema);
