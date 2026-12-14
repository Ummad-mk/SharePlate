const FALLBACK_TOKENS = {
  available: '#1B6B4D',
  urgent: '#A84227',
  claimed: '#A16807',
  in_transit: '#0E6F73',
  delivered: '#18468B',
  user: '#18468B',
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
