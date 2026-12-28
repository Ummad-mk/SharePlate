import mongoose from 'mongoose';

const storySchema = new mongoose.Schema(
  {
    authorId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true
    },
    authorName: {
      type: String,
      required: true,
      trim: true,
      maxlength: 80
    },
    authorRole: {
      type: String,
      trim: true,
      maxlength: 80,
      default: ''
    },
    areaName: {
      type: String,
      trim: true,
      maxlength: 80,
      default: 'Lahore'
    },
    quote: {
      type: String,
      required: true,
      trim: true,
      minlength: 15,
      maxlength: 500
    },
    avatar: {
      type: String,
      default: ''
    },
    verified: {
      type: Boolean,
      default: false
    }
  },
  { timestamps: true }
);

storySchema.index({ createdAt: -1 });

export const Story = mongoose.model('Story', storySchema);
