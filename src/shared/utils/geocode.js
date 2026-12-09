import { DEMO_GEO_DATABASE } from '@/shared/data/seedData.js';

/**
 * Search an area/address in Lahore using Nominatim (button/submit triggered, never per-keystroke),
 * falling back to local DEMO_GEO_DATABASE if offline or rate-limited.
 */
export async function geocodeLahoreArea(query) {
  const clean = (query || '').trim();
  if (!clean) return null;

  try {
    const url = `https://nominatim.openstreetmap.org/search?format=json&limit=1&q=${encodeURIComponent(
      `${clean}, Lahore, Pakistan`
    )}`;
    const res = await fetch(url, { headers: { Accept: 'application/json' } });
    if (res.ok) {
      const results = await res.json();
      if (results?.length > 0) {
        return {
          lat: parseFloat(results[0].lat),
          lng: parseFloat(results[0].lon),
          displayName: results[0].display_name
        };
      }
    }
  } catch {
    // fallback to local Lahore neighborhood coordinates
  }

  const lower = clean.toLowerCase();
  const match = Object.keys(DEMO_GEO_DATABASE).find((k) => lower.includes(k));
  if (match) {
    const [lat, lng] = DEMO_GEO_DATABASE[match];
    return { lat, lng, displayName: `${clean}, Lahore` };
  }
  return null;
}

export async function reverseGeocodeLahore(lat, lng) {
  try {
    const url = `https://nominatim.openstreetmap.org/reverse?format=json&lat=${lat}&lon=${lng}`;
    const res = await fetch(url, { headers: { Accept: 'application/json' } });
    if (res.ok) {
      const data = await res.json();
      if (data?.display_name) {
        const area =
          data.address?.suburb ||
          data.address?.neighbourhood ||
          data.address?.city_district ||
          'Lahore';
        return { address: data.display_name, areaName: area };
      }
    }
  } catch {
    // offline fallback
  }
  return { address: `Lat ${lat.toFixed(4)}, Lng ${lng.toFixed(4)}, Lahore`, areaName: 'Lahore' };
}
