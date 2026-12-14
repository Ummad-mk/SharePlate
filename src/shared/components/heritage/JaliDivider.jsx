import React from 'react';

export function JaliDivider({ className = '' }) {
  return (
    <div className={`sp-jali-divider ${className}`.trim()} role="separator" aria-hidden="true">
      <span className="sp-jali-divider__line" />
      <svg
        width="22"
        height="22"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.25"
      >
        <rect x="6" y="6" width="12" height="12" />
        <rect x="6" y="6" width="12" height="12" transform="rotate(45 12 12)" />
        <circle cx="12" cy="12" r="2" fill="currentColor" stroke="none" />
      </svg>
      <span className="sp-jali-divider__line" />
    </div>
  );
}

export default JaliDivider;
