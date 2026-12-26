const FALLBACK_TOKENS = {
  available: '#0E6B4B',
  urgent: '#D14111',
  claimed: '#2563EB',
  in_transit: '#D97706',
  delivered: '#0E6B4B',
  user: '#0B3B2E',
};

function readCssVar(name, fallback) {
  if (typeof window === 'undefined' || !document?.documentElement) {
    return fallback;
  }
  const value = getComputedStyle(document.documentElement)
    .getPropertyValue(name)
    .trim();
  return value || fallback;
}

export function getMapPinColors() {
  return {
    available: readCssVar('--map-pin-available', FALLBACK_TOKENS.available),
    urgent: readCssVar('--map-pin-urgent', FALLBACK_TOKENS.urgent),
    claimed: FALLBACK_TOKENS.claimed,
    in_transit: FALLBACK_TOKENS.in_transit,
    delivered: FALLBACK_TOKENS.delivered,
    user: readCssVar('--status-in-transit', FALLBACK_TOKENS.user),
  };
}
