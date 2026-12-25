import cron from 'node-cron';
import { Claim } from '../models/Claim.js';
import { Donation } from '../models/Donation.js';
import { Notification } from '../models/Notification.js';
import { RecurringSchedule } from '../models/RecurringSchedule.js';
import { toPublicLocation } from '../utils/geo.js';
import { recomputeDonationStatus } from '../services/statusService.js';
import { notifyNearbyVolunteers } from '../services/alertService.js';

export async function runMaintenanceTick(io) {
  const now = new Date();

  // 1. Claim timeout: claims past expiresAt become timed_out and return quantities
  const expiredClaims = await Claim.find({
    status: 'claimed',
    expiresAt: { $lt: now }
  });

  for (const claim of expiredClaims) {
    const locked = await Claim.findOneAndUpdate(
      { _id: claim._id, status: 'claimed' },
      { $set: { status: 'timed_out' } },
      { new: true }
    );
    if (!locked) continue;

    const incUpdate = {};
    const arrayFilters = [];
    locked.lines.forEach((l, idx) => {
      incUpdate[`items.$[item${idx}].remainingQty`] = l.qty;
      arrayFilters.push({ [`item${idx}._id`]: l.itemId });
    });
    await Donation.updateOne({ _id: locked.donationId }, { $inc: incUpdate }, { arrayFilters });

    const donation = await Donation.findById(locked.donationId);
    if (donation) {
      await recomputeDonationStatus(donation, now);
      if (io) {
        const pub = donation.toObject();
        delete pub.address;
        delete pub.location;
        io.to('browse').emit('donation:updated', pub);
        const safeLocked = locked.toObject();
        delete safeLocked.pickupCode;
        io.to(`claim:${locked._id}`).emit('claim:updated', safeLocked);
      }
      await notifyNearbyVolunteers(donation, io);
    }
  }

  // 2. Item expiry: items with bestBefore < now become expired
  const donationsWithExpiredItems = await Donation.find({
    status: { $in: ['available', 'partially_claimed', 'fully_claimed'] },
    'items.bestBefore': { $lt: now },
    'items.status': { $ne: 'expired' }
  });

  for (const donation of donationsWithExpiredItems) {
    await recomputeDonationStatus(donation, now);
    if (io) {
      if (donation.status === 'expired') {
        io.to('browse').emit('donation:removed', { donationId: donation._id.toString() });
      } else {
        const pub = donation.toObject();
        delete pub.address;
        delete pub.location;
        io.to('browse').emit('donation:updated', pub);
      }
    }
  }

  // 3. Auto-complete: claims in 'collected' for >2 hours become 'picked_up' (confirmedBy: auto)
  const twoHoursAgo = new Date(now.getTime() - 2 * 60 * 60 * 1000);
  const staleCollected = await Claim.find({
    status: 'collected',
    collectedAt: { $lt: twoHoursAgo }
  });

  for (const claim of staleCollected) {
    claim.status = 'picked_up';
    claim.confirmedAt = now;
    claim.confirmedBy = 'auto';
    await claim.save();

    const donation = await Donation.findById(claim.donationId);
    if (donation) await recomputeDonationStatus(donation, now);
    if (io) {
      const safeClaim = claim.toObject();
      delete safeClaim.pickupCode;
      io.to(`claim:${claim._id}`).emit('claim:updated', safeClaim);
    }
  }

  // 4. Alert escalation at 15 min (6 km) and 30 min (10 km)
  const fifteenMinsAgo = new Date(now.getTime() - 15 * 60 * 1000);
  const thirtyMinsAgo = new Date(now.getTime() - 30 * 60 * 1000);

  const stage1 = await Donation.find({
    status: { $in: ['available', 'partially_claimed'] },
    escalationStage: 0,
    createdAt: { $lt: fifteenMinsAgo }
  });
  for (const d of stage1) {
    d.escalationStage = 1;
    await d.save();
    await notifyNearbyVolunteers(d, io, 6);
  }

  const stage2 = await Donation.find({
    status: { $in: ['available', 'partially_claimed'] },
    escalationStage: 1,
    createdAt: { $lt: thirtyMinsAgo }
  });
  for (const d of stage2) {
    d.escalationStage = 2;
    await d.save();
    await notifyNearbyVolunteers(d, io, 10);
  }

  // 5. Auto-publish due recurring surplus schedules
  const currentHour = now.getHours();
  const isWeekend = now.getDay() === 0 || now.getDay() === 6;
  const startOfDay = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  const dueSchedules = await RecurringSchedule.find({
    active: true,
    pickupHour: currentHour,
    $or: [{ lastPublishedAt: null }, { lastPublishedAt: { $lt: startOfDay } }]
  });

  for (const sched of dueSchedules) {
    if (sched.cadence === 'weekends' && !isWeekend) continue;
    if (sched.cadence === 'weekly' && sched.lastPublishedAt) {
      const daysSince = (now.getTime() - new Date(sched.lastPublishedAt).getTime()) / (24 * 3600 * 1000);
      if (daysSince < 7) continue;
    }
    const coords = sched.location?.coordinates || [74.3512, 31.5135];
    const bestBefore = new Date(now.getTime() + 4 * 3600 * 1000);
    const created = await Donation.create({
      donorId: sched.donorId,
      address: sched.address,
      areaName: sched.areaName,
      location: { type: 'Point', coordinates: coords },
      publicLocation: toPublicLocation(coords),
      pickupWindowStart: now,
      pickupWindowEnd: bestBefore,
      allowPartial: true,
      minPortion: 5,
      totalMealsEstimate: sched.totalQty,
      items: [
        {
          name: sched.title,
          foodType: sched.foodType,
          unit: sched.unit,
          mealsPerUnit: 1,
          totalQty: sched.totalQty,
          remainingQty: sched.totalQty,
          bestBefore,
          safetyChecks: { cooked: true, covered: true, storedProperly: true, noLeftoversFromPlates: true }
        }
      ]
    });
    sched.lastPublishedAt = now;
    await sched.save();
    if (io) {
      const pub = created.toObject();
      delete pub.address;
      delete pub.location;
      io.to('browse').emit('donation:new', pub);
    }
  }
}

export function startCronJobs(io) {
  // Run every minute
  return cron.schedule('* * * * *', () => {
    runMaintenanceTick(io).catch((err) => console.error('[cron] tick error:', err.message));
  });
}
