import mongoose from 'mongoose';

const claimLineSchema = new mongoose.Schema(
  {
    itemId: { type: mongoose.Schema.Types.ObjectId, required: true },
    qty: { type: Number, required: true, min: 1 }
  },
  { _id: false }
);

const claimSchema = new mongoose.Schema(
  {
    donationId: { type: mongoose.Schema.Types.ObjectId, ref: 'Donation', required: true },
    claimantId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    lines: {
      type: [claimLineSchema],
      validate: [(v) => Array.isArray(v) && v.length >= 1, 'Claim must have at least one line']
    },
    status: {
      type: String,
      enum: ['claimed', 'collected', 'picked_up', 'timed_out', 'disputed', 'cancelled'],
      default: 'claimed'
    },
    pickupCode: { type: String, required: true, select: false },
    failedCodeAttempts: { type: Number, default: 0 },
    codeLockedUntil: { type: Date, default: null },
    claimedAt: { type: Date, default: Date.now },
    expiresAt: { type: Date, required: true },
    collectedAt: { type: Date, default: null },
    confirmedAt: { type: Date, default: null },
    confirmedBy: { type: String, enum: ['donor', 'auto', null], default: null },
    reportedFlag: { type: Boolean, default: false },
    handoverPhotoUrl: { type: String, default: '' },
    handoverTempC: { type: Number, default: null },
    handoverNotes: { type: String, trim: true, default: '' },
    handoverVerifiedAt: { type: Date, default: null },
    deliveredTo: {
      name: { type: String, trim: true, default: '' },
      location: {
        type: { type: String, enum: ['Point'], default: 'Point' },
        coordinates: { type: [Number], default: undefined }
      }
    }
  },
  { timestamps: true }
);

claimSchema.index({ claimantId: 1, createdAt: -1 });
claimSchema.index({ donationId: 1 });
claimSchema.index(
  { donationId: 1, claimantId: 1 },
  { unique: true, partialFilterExpression: { status: { $in: ['claimed', 'collected'] } } }
);
claimSchema.index({ status: 1, expiresAt: 1 });
claimSchema.index({ status: 1, confirmedAt: -1 });
claimSchema.index({ status: 1, collectedAt: 1 });

export const Claim = mongoose.model('Claim', claimSchema);
