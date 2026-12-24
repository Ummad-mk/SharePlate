const FALLBACK_TOKENS = {
  available: '#0E6B4B',
  urgent: '#D14111',
  claimed: '#125241',
  in_transit: '#0B3B2E',
  delivered: '#0B3B2E',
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
    claimed: readCssVar('--map-pin-claimed', FALLBACK_TOKENS.claimed),
    in_transit: readCssVar('--status-in-transit', FALLBACK_TOKENS.in_transit),
    delivered: readCssVar('--map-pin-delivered', FALLBACK_TOKENS.delivered),
    user: readCssVar('--status-in-transit', FALLBACK_TOKENS.user),
  };
}
