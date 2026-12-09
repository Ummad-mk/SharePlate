import mongoose from 'mongoose';

const ratingSchema = new mongoose.Schema(
  {
    claimId: { type: mongoose.Schema.Types.ObjectId, ref: 'Claim', required: true },
    fromUser: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    toUser: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    stars: { type: Number, required: true, min: 1, max: 5 },
    comment: { type: String, trim: true, maxlength: 500, default: '' }
  },
  { timestamps: true }
);

// One rating per user per claim
ratingSchema.index({ claimId: 1, fromUser: 1 }, { unique: true });

export const Rating = mongoose.model('Rating', ratingSchema);
