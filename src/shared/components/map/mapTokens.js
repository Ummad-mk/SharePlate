const FALLBACK_TOKENS = {
  available: '#2B7A5B',
  urgent: '#C2502E',
  claimed: '#C4830B',
  in_transit: '#2F4B7C',
  delivered: '#1D5A45',
  user: '#2F4B7C',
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
