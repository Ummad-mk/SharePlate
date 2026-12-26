import mongoose from 'mongoose';

const messageSchema = new mongoose.Schema(
  {
    channel: { type: String, enum: ['claim', 'general', 'item'], default: 'claim' },
    claimId: { type: mongoose.Schema.Types.ObjectId, ref: 'Claim', default: null },
    donationId: { type: mongoose.Schema.Types.ObjectId, ref: 'Donation', default: null },
    threadKey: { type: String, default: '' },
    senderId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    recipientId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', default: null },
    text: { type: String, required: true, maxlength: 500, trim: true },
    quickReplyKey: { type: String, default: '' },
    readAt: { type: Date, default: null }
  },
  { timestamps: true }
);

messageSchema.index({ claimId: 1, createdAt: 1 });
messageSchema.index({ channel: 1, createdAt: 1 });
messageSchema.index({ threadKey: 1, createdAt: 1 });
messageSchema.index({ donationId: 1, senderId: 1, recipientId: 1 });

export const Message = mongoose.model('Message', messageSchema);
