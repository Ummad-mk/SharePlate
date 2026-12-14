import React from 'react';
import { useLanguage } from '@/shared/context/LanguageContext.jsx';

export function KhatamLoader({
  fullScreen = false,
  label = 'SharePlate',
  urduLabel = 'شیر پلیٹ',
  className = '',
}) {
  const { lang } = useLanguage();
  return (
    <div
      className={`sp-khatam-loader ${
        fullScreen ? 'sp-khatam-loader--full heritage-jali-bg' : ''
      } ${className}`.trim()}
      role="status"
      aria-live="polite"
    >
      <div className="sp-khatam-loader__emblem" aria-hidden="true">
        <svg width="64" height="64" viewBox="0 0 64 64" fill="none">
          <g className="sp-khatam-spin-cw">
            <rect
              x="14"
              y="14"
              width="36"
              height="36"
              stroke="var(--action-primary-bg)"
              strokeWidth="1.5"
            />
          </g>
          <g className="sp-khatam-spin-ccw">
            <rect
              x="14"
              y="14"
              width="36"
              height="36"
              transform="rotate(45 32 32)"
              stroke="var(--brand-brass)"
              strokeWidth="1.5"
            />
          </g>
          <circle
            cx="32"
            cy="32"
            r="5"
            fill="var(--brand-firoza)"
            className="sp-khatam-pulse"
          />
        </svg>
      </div>
      <div className="sp-khatam-loader__title">{label}</div>
      {lang === 'ur' ? (
        <div className="sp-khatam-loader__urdu ur-text" lang="ur">
          {urduLabel}
        </div>
      ) : null}
    </div>
  );
}

export default KhatamLoader;
