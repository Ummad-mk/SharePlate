import React from 'react';
import { getMapPinColors } from './mapTokens.js';

export function MapLegend({ items, showAttribution = true, className = '' }) {
  const colors = getMapPinColors();
  const legendItems = items || [
    { label: 'Available', color: colors.available },
    { label: 'Urgent (<60m)', color: colors.urgent },
    { label: 'Claimed', color: colors.claimed },
    { label: 'Your position', color: colors.user },
  ];

  return (
    <div className={`sp-map-legend ${className}`.trim()}>
      <div className="sp-map-legend-items">
        <span className="sp-map-legend-title">Map legend:</span>
        {legendItems.map((item) => (
          <span key={item.label} className="sp-map-legend-item">
            <span
              className="sp-map-legend-dot"
              style={{ background: item.color }}
              aria-hidden="true"
            />
            <span>{item.label}</span>
          </span>
        ))}
      </div>
      {showAttribution ? (
        <div style={{ color: 'var(--text-muted)' }}>
          ©{' '}
          <a
            href="https://www.openstreetmap.org/copyright"
            target="_blank"
            rel="noopener noreferrer"
          >
            OpenStreetMap contributors
          </a>
        </div>
      ) : null}
    </div>
  );
}

export default MapLegend;
