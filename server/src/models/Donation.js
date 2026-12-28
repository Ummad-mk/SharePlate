import mongoose from 'mongoose';

const geoPointSchema = new mongoose.Schema(
  {
    type: { type: String, enum: ['Point'], required: true, default: 'Point' },
    coordinates: { type: [Number], required: true } // [lng, lat]
  },
  { _id: false }
);

const donationItemSchema = new mongoose.Schema({
  name: { type: String, required: true, trim: true },
  foodType: {
    type: String,
    enum: ['cooked', 'bakery', 'packaged', 'fruit_veg', 'drinks', 'other'],
    required: true
  },
  unit: {
    type: String,
    enum: ['meals', 'plates', 'kg', 'packs', 'pieces'],
    default: 'meals'
  },
  mealsPerUnit: { type: Number, default: 1, min: 0.1 },
  totalQty: { type: Number, required: true, min: 1 },
  remainingQty: { type: Number, required: true, min: 0 },
  bestBefore: { type: Date, required: true },
  photoUrl: { type: String, default: '' },
  note: { type: String, trim: true, default: '' },
  safetyChecks: {
    cooked: { type: Boolean, required: true },
    covered: { type: Boolean, required: true },
    storedProperly: { type: Boolean, required: true },
    noLeftoversFromPlates: { type: Boolean, required: true }
  },
  status: {
    type: String,
    enum: ['available', 'partially_claimed', 'fully_claimed', 'expired'],
    default: 'available'
  }
});

const donationSchema = new mongoose.Schema(
  {
    donorId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    address: { type: String, required: true, trim: true },
    areaName: { type: String, required: true, trim: true },
    location: { type: geoPointSchema, required: true },
    publicLocation: { type: geoPointSchema, required: true },
    pickupWindowStart: { type: Date, required: true },
    pickupWindowEnd: { type: Date, required: true },
    allowPartial: { type: Boolean, default: true },
    minPortion: { type: Number, default: 1, min: 1 },
    status: {
      type: String,
      enum: ['available', 'partially_claimed', 'fully_claimed', 'completed', 'expired', 'cancelled'],
      default: 'available'
    },
    totalMealsEstimate: { type: Number, default: 0 },
    isWeddingSurplus: { type: Boolean, default: false },
    escalationStage: { type: Number, default: 0 }, // 0=initial, 1=3km/6km, 2=10km
    cancelledAt: { type: Date, default: null },
    media: {
      type: [
        new mongoose.Schema(
          {
            url: { type: String, required: true },
            type: { type: String, enum: ['image', 'video'], default: 'image' }
          },
          { _id: false }
        )
      ],
      default: []
    },
    items: {
      type: [donationItemSchema],
      validate: [(v) => Array.isArray(v) && v.length >= 1 && v.length <= 10, 'Donation must hold 1 to 10 items']
    }
  },
  { timestamps: true }
);

donationSchema.index({ location: '2dsphere' });
donationSchema.index({ publicLocation: '2dsphere' });
donationSchema.index({ status: 1, 'items.bestBefore': 1 });
donationSchema.index({ status: 1, createdAt: -1 });
donationSchema.index({ donorId: 1, createdAt: -1 });
donationSchema.index({ status: 1, escalationStage: 1, createdAt: 1 });

export const Donation = mongoose.model('Donation', donationSchema);
