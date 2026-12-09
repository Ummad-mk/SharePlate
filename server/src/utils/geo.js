/**
 * Round exact [lng, lat] coordinates to ~300 m grid for public map pins
 * so donor street addresses are never leaked publicly.
 */
export function toPublicLocation(coordinates) {
  const [lng = 74.3587, lat = 31.5204] = coordinates || [];
  const step = 0.003; // ~330m at Lahore latitude
  return {
    type: 'Point',
    coordinates: [
      Math.round(lng / step) * step,
      Math.round(lat / step) * step
    ]
  };
}

export function haversineKm([lng1, lat1], [lng2, lat2]) {
  const toRad = (deg) => (deg * Math.PI) / 180;
  const R = 6371;
  const dLat = toRad(lat2 - lat1);
  const dLng = toRad(lng2 - lng1);
  const a =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(toRad(lat1)) * Math.cos(toRad(lat2)) * Math.sin(dLng / 2) ** 2;
  return R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
}
