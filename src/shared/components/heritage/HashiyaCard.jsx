import React from 'react';

function CornerMiter({ pos }) {
  return (
    <svg
      className={`sp-hashiya-corner sp-hashiya-corner--${pos}`}
      viewBox="0 0 14 14"
      fill="none"
      aria-hidden="true"
    >
      <path d="M1 13V1H13" stroke="currentColor" strokeWidth="1.25" />
      <rect
        x="2.5"
        y="2.5"
        width="3"
        height="3"
        transform="rotate(45 4 4)"
        fill="currentColor"
      />
    </svg>
  );
}

export function HashiyaCard({ className = '', children, ...rest }) {
  return (
    <div className={`sp-hashiya-card ${className}`.trim()} {...rest}>
      <CornerMiter pos="tl" />
      <CornerMiter pos="tr" />
      <CornerMiter pos="bl" />
      <CornerMiter pos="br" />
      {children}
    </div>
  );
}

export default HashiyaCard;
