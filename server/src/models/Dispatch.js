import mongoose from 'mongoose';

const dispatchSchema = new mongoose.Schema(
  {
    donationId: { type: mongoose.Schema.Types.ObjectId, ref: 'Donation', required: true },
    claimId: { type: mongoose.Schema.Types.ObjectId, ref: 'Claim' },
    volunteerId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', default: null },
    volunteerName: { type: String, default: '' },
    declinedBy: { type: [{ type: mongoose.Schema.Types.ObjectId, ref: 'User' }], default: [] },
    title: { type: String, required: true, trim: true },
    pickupAddress: { type: String, required: true, trim: true },
    dropoffAddress: { type: String, required: true, trim: true },
    distanceKm: { type: Number, default: 2.5 },
    status: {
      type: String,
      enum: ['open', 'assigned', 'in_transit', 'delivered'],
      default: 'open'
    },
    riderLocation: {
      lat: { type: Number, default: null },
      lng: { type: Number, default: null },
      updatedAt: { type: Date, default: null }
    },
    safeUntil: { type: Date }
  },
  { timestamps: true }
);

dispatchSchema.index({ status: 1, createdAt: -1 });
dispatchSchema.index({ volunteerId: 1, status: 1 });

export const Dispatch = mongoose.model('Dispatch', dispatchSchema);
