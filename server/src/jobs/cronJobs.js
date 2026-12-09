import cron from 'node-cron';
import { Claim } from '../models/Claim.js';
import { Donation } from '../models/Donation.js';
import { Notification } from '../models/Notification.js';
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
        io.to(`claim:${locked._id}`).emit('claim:updated', locked);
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
    if (io) io.to(`claim:${claim._id}`).emit('claim:updated', claim);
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
}

export function startCronJobs(io) {
  // Run every minute
  return cron.schedule('* * * * *', () => {
    runMaintenanceTick(io).catch((err) => console.error('[cron] tick error:', err.message));
  });
}
