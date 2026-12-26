import crypto from 'node:crypto';
import mongoose from 'mongoose';
import { Donation } from '../models/Donation.js';
import { Claim } from '../models/Claim.js';
import { Notification } from '../models/Notification.js';
import { Dispatch } from '../models/Dispatch.js';
import { AppError } from '../middleware/errorHandler.js';
import { recomputeDonationStatus } from './statusService.js';

export async function createAtomicClaim({ donationId, claimant, lines, io }) {
  const now = new Date();
  const donation = await Donation.findById(donationId);
  if (!donation) {
    throw new AppError('Donation not found', 404, 'NOT_FOUND');
  }
  if (['cancelled', 'expired', 'completed'].includes(donation.status)) {
    throw new AppError('This donation is no longer available', 409, 'DONATION_UNAVAILABLE');
  }
  if (donation.pickupWindowEnd && new Date(donation.pickupWindowEnd) <= now) {
    throw new AppError('This donation pickup window has ended', 409, 'PICKUP_WINDOW_ENDED');
  }

  if (donation.donorId.toString() === claimant._id.toString()) {
    throw new AppError('You cannot claim your own donation', 400, 'SELF_CLAIM_NOT_ALLOWED');
  }

  // Enforce one active claim per user per donation
  const existing = await Claim.findOne({
    donationId,
    claimantId: claimant._id,
    status: { $in: ['claimed', 'collected'] }
  });
  if (existing) {
    throw new AppError('You already hold an active claim on this donation', 409, 'ACTIVE_CLAIM_EXISTS');
  }

  // Cap total concurrent active claims per claimant to prevent inventory griefing
  const activeCount = await Claim.countDocuments({
    claimantId: claimant._id,
    status: { $in: ['claimed', 'collected'] }
  });
  if (activeCount >= 5) {
    throw new AppError('You already have the maximum of 5 active claims. Complete or cancel one first.', 429, 'MAX_ACTIVE_CLAIMS');
  }

  // Validate partial / minPortion rules
  for (const line of lines) {
    const item = donation.items.id(line.itemId);
    if (!item) {
      throw new AppError('Requested item not found in donation', 404, 'ITEM_NOT_FOUND');
    }
    if (!donation.allowPartial && line.qty !== item.remainingQty) {
      throw new AppError(`Partial claims disabled; must claim all ${item.remainingQty} of ${item.name}`, 400, 'PARTIAL_DISABLED');
    }
    if (
      donation.allowPartial &&
      line.qty < donation.minPortion &&
      line.qty !== item.remainingQty
    ) {
      throw new AppError(
        `Minimum portion is ${donation.minPortion} (unless taking all ${item.remainingQty} remaining)`,
        400,
        'BELOW_MIN_PORTION'
      );
    }
  }

  // Build atomic filter and arrayFilters for single-document updateOne
  const elemMatches = lines.map((l) => ({
    $elemMatch: {
      _id: new mongoose.Types.ObjectId(l.itemId),
      remainingQty: { $gte: l.qty },
      bestBefore: { $gt: now }
    }
  }));

  const incUpdate = {};
  const arrayFilters = [];
  lines.forEach((l, idx) => {
    const alias = `item${idx}`;
    incUpdate[`items.$[${alias}].remainingQty`] = -l.qty;
    arrayFilters.push({ [`${alias}._id`]: new mongoose.Types.ObjectId(l.itemId) });
  });

  const updateRes = await Donation.updateOne(
    {
      _id: donationId,
      status: { $nin: ['cancelled', 'expired', 'completed'] },
      items: { $all: elemMatches }
    },
    { $inc: incUpdate },
    { arrayFilters }
  );

  if (updateRes.matchedCount === 0) {
    const fresh = await Donation.findById(donationId);
    const conflictItem = fresh?.items.find((it) => {
      const reqLine = lines.find((l) => l.itemId === it._id.toString());
      return reqLine && (it.remainingQty < reqLine.qty || new Date(it.bestBefore) <= now);
    });
    const detail = conflictItem
      ? `Only ${conflictItem.remainingQty} ${conflictItem.unit} of ${conflictItem.name} left`
      : 'Requested quantity is no longer available';
    throw new AppError(detail, 409, 'INSUFFICIENT_QUANTITY');
  }

  const pickupCode = String(crypto.randomInt(1000, 10000));
  const sixtyMins = new Date(now.getTime() + 60 * 60 * 1000);
  const windowEnd = new Date(donation.pickupWindowEnd);
  const expiresAt = windowEnd < sixtyMins ? windowEnd : sixtyMins;

  let claim;
  try {
    claim = await Claim.create({
      donationId,
      claimantId: claimant._id,
      lines,
      pickupCode,
      claimedAt: now,
      expiresAt
    });
  } catch (err) {
    // Compensating rollback to restore quantities if Claim.create fails
    const rollbackInc = {};
    lines.forEach((l, idx) => {
      rollbackInc[`items.$[item${idx}].remainingQty`] = l.qty;
    });
    await Donation.updateOne({ _id: donationId }, { $inc: rollbackInc }, { arrayFilters });
    throw err;
  }

  const updatedDonation = await recomputeDonationStatus(await Donation.findById(donationId));

  try {
    await Dispatch.create({
      donationId: updatedDonation._id,
      claimId: claim._id,
      title: updatedDonation.items?.[0]?.name || 'Surplus Food Pickup',
      pickupAddress: updatedDonation.areaName,
      dropoffAddress: claimant.orgName || claimant.name || 'Verified Shelter',
      status: 'open',
      safeUntil: updatedDonation.pickupWindowEnd
    });
  } catch {
    // non-fatal dispatch creation failure
  }

  const notif = await Notification.create({
    userId: updatedDonation.donorId,
    type: 'claim_created',
    title: 'Food Claimed',
    message: `${claimant.orgName || claimant.name} claimed food from ${updatedDonation.areaName}.`,
    link: '/donor/track'
  });

  if (io) {
    const publicCopy = updatedDonation.toObject();
    delete publicCopy.address;
    delete publicCopy.location;
    if (updatedDonation.status === 'fully_claimed') {
      io.to('browse').emit('donation:removed', { donationId: updatedDonation._id.toString() });
    } else {
      io.to('browse').emit('donation:updated', publicCopy);
    }
    io.to(`user:${updatedDonation.donorId}`).emit('notification:new', notif);
  }

  return { claim, donation: updatedDonation };
}
