import React from 'react';

export function MuhrSeal({
  size = 18,
  variant = 'lapis',
  label = 'Verified Handover',
  className = '',
}) {
  return (
    <span className={`sp-muhr sp-muhr--${variant} ${className}`.trim()} title={label}>
      <svg width={size} height={size} viewBox="0 0 64 64" fill="none" aria-hidden="true">
        <polygon
          points="58.79,43.10 43.10,58.79 20.90,58.79 5.21,43.10 5.21,20.90 20.90,5.21 43.10,5.21 58.79,20.90"
          fill="currentColor"
          fillOpacity="0.12"
          stroke="currentColor"
          strokeWidth="2.4"
          strokeLinejoin="miter"
        />
        <polygon
          points="54.17,41.18 41.18,54.17 22.82,54.17 9.83,41.18 9.83,22.82 22.82,9.83 41.18,9.83 54.17,22.82"
          stroke="currentColor"
          strokeWidth="1"
          strokeDasharray="3 2.5"
        />
        <path
          d="M23 33.5L29 39.5L42 25.5"
          stroke="currentColor"
          strokeWidth="3.2"
          strokeLinecap="square"
          strokeLinejoin="miter"
        />
      </svg>
      <span>{label}</span>
    </span>
  );
}

export default MuhrSeal;
