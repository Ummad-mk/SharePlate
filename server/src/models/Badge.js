import mongoose from 'mongoose';

const badgeSchema = new mongoose.Schema(
  {
    userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    key: {
      type: String,
      enum: ['first_rescue', 'ten_meals_saved', 'fast_responder', 'reliable'],
      required: true
    },
    label: { type: String, required: true },
    awardedAt: { type: Date, default: Date.now }
  },
  { timestamps: true }
);

badgeSchema.index({ userId: 1, key: 1 }, { unique: true });

export const Badge = mongoose.model('Badge', badgeSchema);
