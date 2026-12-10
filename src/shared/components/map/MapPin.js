import L from 'leaflet';

export function createMapPin(color, label, { size = 'md', darkText = false } = {}) {
  const px = size === 'sm' ? 28 : 32;
  const classes = [
    'sp-map-pin',
    size === 'sm' ? 'sp-map-pin--sm' : '',
    darkText ? 'sp-map-pin--accent' : '',
  ]
    .filter(Boolean)
    .join(' ');

  return L.divIcon({
    className: 'custom-map-pin',
    html: `<div class="${classes}" style="background-color:${color};">${label}</div>`,
    iconSize: [px, px],
    iconAnchor: [px / 2, px],
    popupAnchor: [0, -(px - 2)],
  });
}
