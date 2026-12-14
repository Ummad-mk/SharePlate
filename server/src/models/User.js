import mongoose from 'mongoose';

const geoPointSchema = new mongoose.Schema(
  {
    type: { type: String, enum: ['Point'], default: 'Point' },
    coordinates: { type: [Number], default: [74.3587, 31.5204] } // [lng, lat]
  },
  { _id: false }
);

const userSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true },
    email: { type: String, required: true, unique: true, lowercase: true, trim: true },
    passwordHash: { type: String, required: true },
    role: { type: String, enum: ['donor', 'volunteer', 'admin'], required: true, default: 'donor' },
    phone: { type: String, trim: true, default: '' },
    orgName: { type: String, trim: true, default: '' },
    isVerified: { type: Boolean, default: false },
    baseLocation: { type: geoPointSchema, default: () => ({ type: 'Point', coordinates: [74.3587, 31.5204] }) },
    radiusKm: { type: Number, default: 5, min: 1, max: 50 },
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

export const User = mongoose.model('User', userSchema);
