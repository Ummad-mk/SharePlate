import { Claim } from '../models/Claim.js';

export function deriveItemStatus(item, now = new Date()) {
  if (new Date(item.bestBefore) <= now) {
    return 'expired';
  }
  if (item.remainingQty <= 0) {
    return 'fully_claimed';
  }
  if (item.remainingQty < item.totalQty) {
    return 'partially_claimed';
  }
  return 'available';
}

export async function recomputeDonationStatus(donation, now = new Date()) {
  if (donation.status === 'cancelled') {
    return donation;
  }

  const windowEnded = Boolean(donation.pickupWindowEnd && new Date(donation.pickupWindowEnd) <= now);
  for (const item of donation.items) {
    item.status = deriveItemStatus(item, now);
    if (windowEnded && item.status === 'available') {
      item.status = 'expired';
    }
  }

  const allExpired = donation.items.every((i) => i.status === 'expired');
  const allClaimedOrExpired = donation.items.every(
    (i) => i.status === 'fully_claimed' || i.status === 'expired'
  );
  const anyClaimed = donation.items.some(
    (i) => i.status === 'partially_claimed' || i.status === 'fully_claimed'
  );

  if (allExpired) {
    donation.status = 'expired';
  } else if (allClaimedOrExpired) {
    const activeClaims = await Claim.countDocuments({
      donationId: donation._id,
      status: { $in: ['claimed', 'collected'] }
    });
    const completedClaims = await Claim.countDocuments({
      donationId: donation._id,
      status: 'picked_up'
    });
    donation.status = activeClaims === 0 && completedClaims > 0 ? 'completed' : 'fully_claimed';
  } else if (anyClaimed) {
    donation.status = 'partially_claimed';
  } else {
    donation.status = 'available';
  }

  await donation.save();
  return donation;
}
