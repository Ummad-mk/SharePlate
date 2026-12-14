import { useEffect, useState } from 'react';
import { useLanguage } from '@/shared/context/LanguageContext.jsx';

function LoaderCornerScroll({ corner }) {
  return (
    <svg
      className={`sp-loader-corner sp-loader-corner--${corner}`}
      viewBox="0 0 80 80"
      fill="none"
      aria-hidden="true"
    >
      <path
        d="M4 58 C6 36 16 20 34 10 C42 6 50 5 58 4"
        stroke="#B89668"
        strokeWidth="1.2"
        strokeLinecap="round"
      />
      <path
        d="M12 42 C14 28 24 18 42 12"
        stroke="#B89668"
        strokeWidth="1.1"
        strokeLinecap="round"
      />
      <path
        d="M18 18 C12 22 10 29 14 33 C18 37 25 32 23 26 C21 20 26 16 32 18 C28 11 22 10 18 18 Z"
        fill="#C9A878"
        fillOpacity="0.45"
        stroke="#B89668"
        strokeWidth="0.9"
      />
      <path
        d="M8 10 C11 6 15 6 17 10 C14 13 10 13 8 10 Z"
        fill="#C9A878"
        fillOpacity="0.55"
      />
      <circle cx="38" cy="18" r="2" fill="#C4562C" fillOpacity="0.55" />
      <circle cx="18" cy="38" r="2" fill="#C4562C" fillOpacity="0.55" />
    </svg>
  );
}

/**
 * Full-screen heritage Shamsa / Kashi-kari mandala loading screen for SharePlate.
 * Also supports compact inline mode when fullScreen={false}.
 */
export function KhatamLoader({
  fullScreen = false,
  label = 'SharePlate',
  urduLabel = 'شیر پلیٹ',
  statusText = 'Loading food rescue feed...',
  tagline = 'Community Food Rescue · PFA Aligned',
  progress,
  className = '',
}) {
  const { lang } = useLanguage();
  const [autoProgress, setAutoProgress] = useState(18);

  useEffect(() => {
    if (progress != null) return undefined;
    const timer = setInterval(() => {
      setAutoProgress((prev) => (prev >= 92 ? 92 : prev + Math.max(2, Math.round((95 - prev) * 0.14))));
    }, 180);
    return () => clearInterval(timer);
  }, [progress]);

  const pct = progress != null ? progress : autoProgress;
  const outerPetals = Array.from({ length: 16 }, (_, i) => i * 22.5);
  const innerPetals = Array.from({ length: 12 }, (_, i) => i * 30);

  return (
    <div
      className={`sp-khatam-loader ${
        fullScreen ? 'sp-khatam-loader--full sp-heritage-loader-screen' : ''
      } ${className}`.trim()}
      role="status"
      aria-live="polite"
    >
      {fullScreen ? (
        <>
          {/* Double-line outer golden frame + 4 corner scrolls */}
          <div className="sp-loader-frame" aria-hidden="true">
            <LoaderCornerScroll corner="tl" />
            <LoaderCornerScroll corner="tr" />
            <LoaderCornerScroll corner="bl" />
            <LoaderCornerScroll corner="br" />
          </div>

          {/* Seamless Lahore monument horizon etchings */}
          <div className="sp-loader-monuments" aria-hidden="true">
            <img
              src="/assets/heritage/badshahi-mosque.png"
              alt=""
              className="sp-loader-mon sp-loader-mon--start"
            />
            <img
              src="/assets/heritage/lahore-fort.png"
              alt=""
              className="sp-loader-mon sp-loader-mon--end"
            />
          </div>
        </>
      ) : null}

      <div className="sp-loader-center">
        {/* Rotating Shamsa Mandala + Kashi Star Emblem */}
        <div className="sp-shamsa-wrap" aria-hidden="true">
          <svg
            className="sp-shamsa-svg"
            viewBox="0 0 280 280"
            fill="none"
          >
            {/* Outer slowly rotating terracotta & brass floral lace mandala */}
            <g className="sp-khatam-spin-cw" style={{ transformOrigin: '140px 140px' }}>
              {outerPetals.map((deg) => (
                <g key={`op-${deg}`} transform={`rotate(${deg} 140 140)`}>
                  <path
                    d="M140 12 C148 24 152 34 140 42 C128 34 132 24 140 12 Z"
                    fill="#C99A64"
                    fillOpacity="0.22"
                    stroke="#B8864E"
                    strokeWidth="1"
                  />
                  <path
                    d="M140 20 C144 26 144 33 140 37 C136 33 136 26 140 20 Z"
                    fill="#C4562C"
                    fillOpacity="0.62"
                  />
                  <circle cx="140" cy="10" r="2.2" fill="#C28A2E" />
                  <path
                    d="M152 38 C160 28 166 28 172 36"
                    stroke="#B8864E"
                    strokeWidth="0.9"
                    strokeOpacity="0.7"
                    fill="none"
                  />
                </g>
              ))}
              <circle cx="140" cy="140" r="98" stroke="#C8A262" strokeWidth="1.2" strokeOpacity="0.7" />
              <circle cx="140" cy="140" r="92" stroke="#C4562C" strokeWidth="0.9" strokeOpacity="0.45" strokeDasharray="3 4" />
            </g>

            {/* Counter-rotating inner brass double ring */}
            <g className="sp-khatam-spin-ccw" style={{ transformOrigin: '140px 140px' }}>
              <circle cx="140" cy="140" r="82" stroke="#D9A858" strokeWidth="3" strokeOpacity="0.4" />
              <circle
                cx="140"
                cy="140"
                r="82"
                stroke="url(#sp-loader-gold-arc)"
                strokeWidth="3.5"
                strokeDasharray="120 400"
                strokeLinecap="round"
              />
              {innerPetals.map((deg) => (
                <circle
                  key={`ip-${deg}`}
                  cx="140"
                  cy="66"
                  r="2.1"
                  fill="#C4562C"
                  fillOpacity="0.55"
                  transform={`rotate(${deg} 140 140)`}
                />
              ))}
            </g>

            {/* Center 8-point octagonal Kashi-kari SharePlate medallion */}
            <g transform="translate(140 140)">
              <rect
                x="-46"
                y="-46"
                width="92"
                height="92"
                rx="6"
                fill="#1D4A75"
                stroke="#C89232"
                strokeWidth="2.5"
              />
              <rect
                x="-46"
                y="-46"
                width="92"
                height="92"
                rx="6"
                transform="rotate(45)"
                fill="#1D4A75"
                stroke="#C89232"
                strokeWidth="2.5"
              />
              <circle cx="0" cy="0" r="44" fill="#FBF6EC" stroke="#C4562C" strokeWidth="2.5" />
              <circle cx="0" cy="0" r="39" fill="none" stroke="#1D4A75" strokeWidth="1" strokeDasharray="3 3" />

              {/* Golden 8-point star above bowl */}
              <g className="sp-khatam-pulse" transform="translate(0 -12)">
                <path
                  d="M0 -9 L2.4 -2.4 L9 0 L2.4 2.4 L0 9 L-2.4 2.4 L-9 0 L-2.4 -2.4 Z"
                  fill="#D6A142"
                />
                <circle cx="0" cy="0" r="2" fill="#FFFDF8" />
              </g>

              {/* Cobalt sharing bowl */}
              <path
                d="M-21 4 H21 C20 18 11 26 0 26 C-11 26 -20 18 -21 4 Z"
                fill="#1D4A75"
                stroke="#16395C"
                strokeWidth="1.2"
              />
              <ellipse cx="0" cy="4" rx="21" ry="4.5" fill="#C89232" stroke="#9D6C1E" strokeWidth="1" />
              <ellipse cx="0" cy="4" rx="16.5" ry="2.8" fill="#FBF6EC" />
            </g>

            <defs>
              <linearGradient id="sp-loader-gold-arc" x1="0" y1="0" x2="280" y2="280" gradientUnits="userSpaceOnUse">
                <stop stopColor="#FFF0C4" />
                <stop offset="0.5" stopColor="#D99B38" />
                <stop offset="1" stopColor="#B84A26" />
              </linearGradient>
            </defs>
          </svg>
        </div>

        <div className="sp-loader-wordmark">{label}</div>
        {lang === 'ur' ? (
          <div className="sp-khatam-loader__urdu ur-text" lang="ur">
            {urduLabel}
          </div>
        ) : null}

        <div className="sp-loader-tagline">
          <span className="sp-loader-tagline-star" aria-hidden="true">&#10048;</span>
          <span>{tagline}</span>
          <span className="sp-loader-tagline-star" aria-hidden="true">&#10048;</span>
        </div>

        {fullScreen ? (
          <div className="sp-loader-progress-block">
            <div className="sp-loader-status">{statusText}</div>
            <div className="sp-loader-bar-track">
              <div
                className="sp-loader-bar-fill"
                style={{ width: `${Math.min(100, Math.max(8, pct))}%` }}
              />
            </div>
            <div className="sp-loader-pct tabular-nums">{pct}%</div>
            <div className="sp-loader-dot-spinner" aria-hidden="true">
              {Array.from({ length: 8 }, (_, i) => (
                <span key={i} style={{ '--i': i }} />
              ))}
            </div>
          </div>
        ) : null}
      </div>
    </div>
  );
}

export default KhatamLoader;
