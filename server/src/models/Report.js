import mongoose from 'mongoose';

const reportSchema = new mongoose.Schema(
  {
    claimId: { type: mongoose.Schema.Types.ObjectId, ref: 'Claim', required: true },
    messageId: { type: mongoose.Schema.Types.ObjectId, ref: 'Message', default: null },
    reporterId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    reason: { type: String, required: true, trim: true, maxlength: 500 },
    status: { type: String, enum: ['open', 'reviewed', 'resolved', 'dismissed'], default: 'open' },
    adminNote: { type: String, trim: true, default: '' }
  },
  { timestamps: true }
);

export const Report = mongoose.model('Report', reportSchema);
