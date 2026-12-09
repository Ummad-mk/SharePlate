export function formatCountdown(untilIso) {
  if (!untilIso) return { text: 'Available', isExpired: false, isUrgent: false };
  const diffMs = new Date(untilIso).getTime() - Date.now();
  if (diffMs <= 0) {
    return { text: 'Expired', isExpired: true, isUrgent: true };
  }
  const hours = Math.floor(diffMs / (1000 * 60 * 60));
  const minutes = Math.floor((diffMs % (1000 * 60 * 60)) / (1000 * 60));
  const seconds = Math.floor((diffMs % (1000 * 60)) / 1000);
  const text = hours > 0 ? `Safe for ${hours}h ${minutes}m` : `Safe for ${minutes}m ${seconds}s`;
  const isUrgent = diffMs < 60 * 60 * 1000;
  return { text, isExpired: false, isUrgent };
}

export function getStatusBadge(status) {
  switch (status) {
    case 'claimed':
      return { badgeClass: 'badge-saffron', badgeLabel: 'Claimed (Preparing)' };
    case 'assigned':
      return { badgeClass: 'badge-primary', badgeLabel: 'Volunteer En Route' };
    case 'picked_up':
      return { badgeClass: 'badge-primary', badgeLabel: 'In Transit' };
    case 'delivered':
      return { badgeClass: 'badge-safe', badgeLabel: 'Delivered & Saved' };
    default:
      return { badgeClass: 'badge-safe', badgeLabel: 'Available Now' };
  }
}
