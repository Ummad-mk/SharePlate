import mongoose from 'mongoose';

const recurringScheduleSchema = new mongoose.Schema(
  {
    donorId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    title: { type: String, required: true, trim: true, maxlength: 120 },
    foodType: {
      type: String,
      enum: ['cooked', 'bakery', 'packaged', 'fruit_veg', 'drinks', 'other'],
      default: 'cooked'
    },
    unit: {
      type: String,
      enum: ['meals', 'plates', 'kg', 'packs', 'pieces'],
      default: 'meals'
    },
    totalQty: { type: Number, required: true, min: 1 },
    areaName: { type: String, trim: true, default: 'Gulberg III' },
    address: { type: String, trim: true, default: 'MM Alam Road, Gulberg III, Lahore' },
    location: {
      type: { type: String, enum: ['Point'], default: 'Point' },
      coordinates: { type: [Number], default: [74.3512, 31.5135] }
    },
    cadence: {
      type: String,
      enum: ['daily', 'weekly', 'weekends'],
      default: 'daily'
    },
    pickupHour: { type: Number, min: 0, max: 23, default: 22 },
    active: { type: Boolean, default: true },
    lastPublishedAt: { type: Date, default: null }
  },
  { timestamps: true }
);

recurringScheduleSchema.index({ donorId: 1, active: 1 });
recurringScheduleSchema.index({ active: 1, pickupHour: 1, lastPublishedAt: 1 });

export const RecurringSchedule = mongoose.model('RecurringSchedule', recurringScheduleSchema);
