import { User } from '../models/User.js';
import { Notification } from '../models/Notification.js';
import { sendMail } from '../config/mailer.js';

function isWithinQuietHours(quietHours) {
  if (!quietHours?.start || !quietHours?.end) return false;
  const now = new Date();
  const hhmm = `${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}`;
  if (quietHours.start <= quietHours.end) {
    return hhmm >= quietHours.start && hhmm <= quietHours.end;
  }
  return hhmm >= quietHours.start || hhmm <= quietHours.end;
}

export async function notifyNearbyVolunteers(donation, io, radiusOverrideKm = null) {
  // Broadcast to all registered heroes/NGOs (never silently drop new/distant volunteers).
  // Radius override is only used for escalated reminders.
  const coords = donation.location?.coordinates || [74.3587, 31.5204];
  const query = { role: 'volunteer' };
  if (radiusOverrideKm) {
    query.baseLocation = {
      $geoWithin: {
        $centerSphere: [coords, radiusOverrideKm / 6378.1]
      }
    };
  }

  const volunteers = await User.find(query);

  const itemTypes = donation.items.map((i) => i.foodType);
  const soonestBestBefore = donation.items.reduce(
    (min, i) => (new Date(i.bestBefore) < min ? new Date(i.bestBefore) : min),
    new Date(donation.items[0].bestBefore)
  );
  const isUrgent = soonestBestBefore.getTime() - Date.now() <= 2 * 60 * 60 * 1000;

  for (const vol of volunteers) {
    if (isWithinQuietHours(vol.preferences?.quietHours)) continue;
    if (
      vol.preferences?.foodTypes?.length &&
      !itemTypes.some((t) => vol.preferences.foodTypes.includes(t))
    ) {
      continue;
    }
    if (vol.preferences?.minQty && donation.totalMealsEstimate < vol.preferences.minQty) {
      continue;
    }

    const primaryItem = donation.items?.[0]?.name;
    const notif = await Notification.create({
      userId: vol._id,
      type: isUrgent ? 'urgent_donation' : 'new_donation',
      title: isUrgent ? 'Urgent Surplus Near You' : 'New Surplus Available',
      message: primaryItem
        ? `${primaryItem} (${donation.totalMealsEstimate} meals) available in ${donation.areaName}.`
        : `${donation.totalMealsEstimate} meals available in ${donation.areaName}.`,
      link: `/donations/${donation._id}`
    });

    if (io) {
      io.to(`user:${vol._id}`).emit('notification:new', notif);
    }

    if (isUrgent || vol.preferences?.emailAlerts) {
      sendMail({
        to: vol.email,
        subject: `SharePlate: Surplus food in ${donation.areaName}`,
        text: `${donation.totalMealsEstimate} meals are available for pickup in ${donation.areaName}. Open SharePlate to claim.`
      }).catch(() => {});
    }
  }
}
