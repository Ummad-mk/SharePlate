import cron from 'node-cron';
import { Claim } from '../models/Claim.js';
import { Donation } from '../models/Donation.js';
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
      { returnDocument: 'after' }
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

  // 2. Item expiry: items with bestBefore < now or donations past pickupWindowEnd become expired
  const donationsWithExpiredItems = await Donation.find({
    status: { $in: ['available', 'partially_claimed', 'fully_claimed'] },
    $or: [
      { 'items.bestBefore': { $lt: now }, 'items.status': { $ne: 'expired' } },
      { pickupWindowEnd: { $lt: now } }
    ]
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
  })
    .select('_id')
    .lean();

  for (const stub of staleCollected) {
    const claim = await Claim.findOneAndUpdate(
      { _id: stub._id, status: 'collected' },
      { $set: { status: 'picked_up', confirmedAt: now, confirmedBy: 'auto' } },
      { returnDocument: 'after' }
    );
    if (!claim) continue;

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
  })
    .select('_id')
    .lean();
  for (const stub of stage1) {
    const d = await Donation.findOneAndUpdate(
      { _id: stub._id, escalationStage: 0 },
      { $set: { escalationStage: 1 } },
      { returnDocument: 'after' }
    );
    if (!d) continue;
    await notifyNearbyVolunteers(d, io, 6);
  }

  const stage2 = await Donation.find({
    status: { $in: ['available', 'partially_claimed'] },
    escalationStage: 1,
    createdAt: { $lt: thirtyMinsAgo }
  })
    .select('_id')
    .lean();
  for (const stub of stage2) {
    const d = await Donation.findOneAndUpdate(
      { _id: stub._id, escalationStage: 1 },
      { $set: { escalationStage: 2 } },
      { returnDocument: 'after' }
    );
    if (!d) continue;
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
    const lockedSched = await RecurringSchedule.findOneAndUpdate(
      {
        _id: sched._id,
        active: true,
        $or: [{ lastPublishedAt: null }, { lastPublishedAt: { $lt: startOfDay } }]
      },
      { $set: { lastPublishedAt: now } },
      { returnDocument: 'after' }
    );
    if (!lockedSched) continue;

    const coords = lockedSched.location?.coordinates || [74.3512, 31.5135];
    const bestBefore = new Date(now.getTime() + 4 * 3600 * 1000);
    const created = await Donation.create({
      donorId: lockedSched.donorId,
      address: lockedSched.address,
      areaName: lockedSched.areaName,
      location: { type: 'Point', coordinates: coords },
      publicLocation: toPublicLocation(coords),
      pickupWindowStart: now,
      pickupWindowEnd: bestBefore,
      allowPartial: true,
      minPortion: 5,
      totalMealsEstimate: lockedSched.totalQty,
      items: [
        {
          name: lockedSched.title,
          foodType: lockedSched.foodType,
          unit: lockedSched.unit,
          mealsPerUnit: 1,
          totalQty: lockedSched.totalQty,
          remainingQty: lockedSched.totalQty,
          bestBefore,
          safetyChecks: { cooked: true, covered: true, storedProperly: true, noLeftoversFromPlates: true }
        }
      ]
    });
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
