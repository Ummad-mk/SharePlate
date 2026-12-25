import { useEffect, useState } from 'react';

function LoaderCornerScroll({ corner, ornate = false }) {
  if (ornate) {
    return (
      <svg
        className={`sp-loader-corner sp-loader-corner--home sp-loader-corner--${corner}`}
        viewBox="0 0 110 110"
        fill="none"
        aria-hidden="true"
      >
        <path
          d="M6 92 C6 58 20 30 50 14 C64 7 78 6 92 6"
          stroke="#B58D53"
          strokeWidth="1.25"
          strokeLinecap="round"
        />
        <path
          d="M14 68 C16 42 32 24 68 14"
          stroke="#B58D53"
          strokeWidth="1.1"
          strokeLinecap="round"
        />
        <path
          d="M24 24 C16 30 14 40 20 46 C26 52 35 44 31 35 C27 26 35 21 46 25 C40 15 31 15 24 24 Z"
          fill="#D4B07A"
          fillOpacity="0.48"
          stroke="#A87E45"
          strokeWidth="0.95"
        />
        <path
          d="M8 10 C13 6 19 6 22 11 C18 16 12 16 8 10 Z"
          fill="#C9A26B"
          fillOpacity="0.62"
          stroke="#A87E45"
          strokeWidth="0.8"
        />
        <path
          d="M36 16 C42 10 52 10 56 16 C50 20 42 20 36 16 Z M16 36 C10 42 10 52 16 56 C20 50 20 42 16 36 Z"
          fill="#D4B07A"
          fillOpacity="0.45"
          stroke="#A87E45"
          strokeWidth="0.75"
        />
        <circle cx="52" cy="22" r="2.2" fill="#BD4A25" fillOpacity="0.58" />
        <circle cx="22" cy="52" r="2.2" fill="#BD4A25" fillOpacity="0.58" />
        <circle cx="30" cy="30" r="2.4" fill="#F2C97D" stroke="#A87E45" strokeWidth="0.7" />
      </svg>
    );
  }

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

function LoaderTaglineSprig({ side }) {
  return (
    <svg
      className={`sp-loader-tagline-sprig sp-loader-tagline-sprig--${side}`}
      width="18"
      height="14"
      viewBox="0 0 20 14"
      fill="none"
      aria-hidden="true"
    >
      <path d="M18 7 C12 7 7 5 2 3" stroke="#B58D53" strokeWidth="1" strokeLinecap="round" />
      <path d="M18 7 C12 7 7 9 2 11" stroke="#B58D53" strokeWidth="1" strokeLinecap="round" />
      <ellipse cx="10" cy="4.2" rx="2.6" ry="1.3" transform="rotate(-18 10 4.2)" fill="#C9A05F" fillOpacity="0.85" />
      <ellipse cx="10" cy="9.8" rx="2.6" ry="1.3" transform="rotate(18 10 9.8)" fill="#C9A05F" fillOpacity="0.85" />
      <circle cx="15" cy="7" r="1.5" fill="#B58D53" />
    </svg>
  );
}

/**
 * Full-screen heritage Shamsa / Kashi-kari mandala loading screen for SharePlate.
 * Also supports compact inline mode when fullScreen={false}.
 */
export function KhatamLoader({
  fullScreen = false,
  home = false,
  label = 'SharePlate',
  statusText = 'Loading food rescue feed...',
  tagline = 'Community Food Rescue',
  progress,
  className = '',
}) {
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
      } ${home ? 'sp-khatam-loader--home' : ''} ${className}`.trim()}
      role="status"
      aria-live="polite"
    >
      {fullScreen ? (
        <>
          {/* Double-line outer golden frame + 4 corner scrolls */}
          <div className="sp-loader-frame" aria-hidden="true">
            <LoaderCornerScroll corner="tl" ornate={home} />
            <LoaderCornerScroll corner="tr" ornate={home} />
            <LoaderCornerScroll corner="bl" ornate={home} />
            <LoaderCornerScroll corner="br" ornate={home} />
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
        {/* Rotating Shamsa Mandala + Kashi Star Emblem (~376px wreath with ~188px central cobalt star) */}
        <div className="sp-shamsa-wrap" aria-hidden="true">
          <svg
            className="sp-shamsa-svg"
            viewBox={home ? '0 0 380 380' : '0 0 280 280'}
            fill="none"
          >
            {home ? (
              <>
                <defs>
                  <linearGradient id="sp-loader-crimson-ring" x1="65" y1="65" x2="315" y2="315" gradientUnits="userSpaceOnUse">
                    <stop offset="0%" stopColor="#F5DBA2" />
                    <stop offset="32%" stopColor="#D89A48" />
                    <stop offset="68%" stopColor="#BA4722" />
                    <stop offset="100%" stopColor="#F5DBA2" />
                  </linearGradient>
                  <linearGradient id="sp-loader-gold-sheen" x1="80" y1="70" x2="300" y2="310" gradientUnits="userSpaceOnUse">
                    <stop offset="0%" stopColor="#FFF7DC" />
                    <stop offset="50%" stopColor="#D7A14B" />
                    <stop offset="100%" stopColor="#FFF0C4" />
                  </linearGradient>
                </defs>

                {/* Outer circular wreath of gold vines & small terracotta flowers */}
                <g className="sp-khatam-spin-cw" style={{ transformOrigin: '190px 190px' }}>
                  <circle cx="190" cy="190" r="168" stroke="#C59B5E" strokeWidth="1.1" strokeOpacity="0.6" />
                  <circle cx="190" cy="190" r="144" stroke="#C59B5E" strokeWidth="1" strokeOpacity="0.6" strokeDasharray="3 3" />
                  {outerPetals.map((deg) => (
                    <g key={`hw-${deg}`} transform={`rotate(${deg} 190 190)`}>
                      {/* Gold pointed outer leaf finial */}
                      <path
                        d="M190 8 C196 19 197 30 190 38 C183 30 184 19 190 8 Z"
                        fill="#E5C489"
                        fillOpacity="0.4"
                        stroke="#B58D53"
                        strokeWidth="1"
                      />
                      {/* Curling vine scroll connecting blossoms */}
                      <path
                        d="M198 34 C208 26 218 28 224 38"
                        stroke="#B58D53"
                        strokeWidth="1.1"
                        fill="none"
                      />
                      {/* Small rust 5-petal blossom tucked between outer finials */}
                      <g transform="translate(216 32)">
                        {[0, 72, 144, 216, 288].map((pDeg) => (
                          <ellipse
                            key={pDeg}
                            cx="0"
                            cy="-3.2"
                            rx="1.6"
                            ry="2.6"
                            transform={`rotate(${pDeg})`}
                            fill="#BD4A25"
                            fillOpacity="0.88"
                          />
                        ))}
                        <circle cx="0" cy="0" r="1.6" fill="#F2C97D" />
                      </g>
                    </g>
                  ))}
                </g>

                {/* Highlighted crimson-and-gold double inner ring */}
                <g className="sp-khatam-spin-ccw" style={{ transformOrigin: '190px 190px' }}>
                  <circle cx="190" cy="190" r="126" stroke="#D8A756" strokeWidth="2.5" strokeOpacity="0.55" />
                  <circle cx="190" cy="190" r="118" stroke="url(#sp-loader-crimson-ring)" strokeWidth="8" strokeOpacity="0.85" />
                  <circle cx="190" cy="190" r="112" stroke="url(#sp-loader-gold-sheen)" strokeWidth="1.8" />
                  <circle cx="242" cy="96" r="4" fill="#FFF7DF" fillOpacity="0.85" />
                  <circle cx="96" cy="242" r="3.5" fill="#FFF7DF" fillOpacity="0.75" />
                </g>

                {/* Upright Central 8-point cobalt star (~188px span) with floral inlay */}
                <g transform="translate(190 190)">
                  <rect
                    x="-66.5"
                    y="-66.5"
                    width="133"
                    height="133"
                    rx="7"
                    fill="#193F70"
                    stroke="#D9A74A"
                    strokeWidth="2.8"
                  />
                  <rect
                    x="-66.5"
                    y="-66.5"
                    width="133"
                    height="133"
                    rx="7"
                    transform="rotate(45)"
                    fill="#193F70"
                    stroke="#D9A74A"
                    strokeWidth="2.8"
                  />
                  {/* Star corner rust flowers inside cobalt band */}
                  {[0, 45, 90, 135, 180, 225, 270, 315].map((deg) => (
                    <g key={`sf-${deg}`} transform={`rotate(${deg}) translate(0 -74)`}>
                      <circle cx="0" cy="0" r="5" fill="#BD4A25" stroke="#F2C97D" strokeWidth="0.7" />
                      <circle cx="0" cy="0" r="1.8" fill="#FBF8F3" />
                      <circle cx="-11" cy="8" r="1.6" fill="#F2C97D" fillOpacity="0.85" />
                      <circle cx="11" cy="8" r="1.6" fill="#F2C97D" fillOpacity="0.85" />
                    </g>
                  ))}

                  {/* Central ivory disk */}
                  <circle cx="0" cy="0" r="56" fill="#FBF8F3" stroke="#BD4A25" strokeWidth="2.4" />
                  <circle cx="0" cy="0" r="50.5" fill="none" stroke="#193F70" strokeWidth="1" strokeDasharray="3.2 3.2" />

                  {/* Decorative inner terracotta-gold floral sprigs flanking bowl */}
                  {[-33, 33].map((xPos) => (
                    <g key={`leaf-${xPos}`} transform={`translate(${xPos} -4)`}>
                      <circle cx="0" cy="-6" r="2.2" fill="#BD4A25" fillOpacity="0.82" />
                      <ellipse cx={xPos < 0 ? 4 : -4} cy="4" rx="3" ry="1.5" transform={`rotate(${xPos < 0 ? 25 : -25})`} fill="#2A6E74" fillOpacity="0.75" />
                    </g>
                  ))}

                  {/* Golden 8-point star above bowl */}
                  <g className="sp-khatam-pulse" transform="translate(0 -18)">
                    <path
                      d="M0 -11 L2.8 -2.8 L11 0 L2.8 2.8 L0 11 L-2.8 2.8 L-11 0 L-2.8 -2.8 Z"
                      fill="#D6A142"
                    />
                    <circle cx="0" cy="0" r="2.4" fill="#FFFDF8" />
                  </g>

                  {/* Upright Cobalt Sharing Bowl */}
                  <path
                    d="M-26 4 H26 C24.5 22 14 32 0 32 C-14 32 -24.5 22 -26 4 Z"
                    fill="#193F70"
                    stroke="#143158"
                    strokeWidth="1.4"
                  />
                  <ellipse cx="0" cy="4" rx="26" ry="5.5" fill="#D59D40" stroke="#9D6C1E" strokeWidth="1" />
                  <ellipse cx="0" cy="4" rx="20.5" ry="3.3" fill="#FBF8F3" />
                </g>
              </>
            ) : (
              <>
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

                {/* Center 8-point octagonal SharePlate medallion */}
                <g transform="translate(140 140)">
                  <rect
                    x="-46"
                    y="-46"
                    width="92"
                    height="92"
                    rx="6"
                    fill="#0B3B2E"
                    stroke="#D6B87A"
                    strokeWidth="2.5"
                  />
                  <rect
                    x="-46"
                    y="-46"
                    width="92"
                    height="92"
                    rx="6"
                    transform="rotate(45)"
                    fill="#0B3B2E"
                    stroke="#D6B87A"
                    strokeWidth="2.5"
                  />
                  <circle cx="0" cy="0" r="44" fill="#125241" stroke="#D6B87A" strokeWidth="1.5" />
                  <circle cx="0" cy="0" r="39" fill="none" stroke="#D6B87A" strokeOpacity="0.55" strokeWidth="1" strokeDasharray="3 3" />

                  <g className="sp-khatam-pulse" transform="translate(0 -14)">
                    <polygon points="0,-7.5 4.8,0 0,7.5 -4.8,0" fill="#D6B87A" />
                    <circle cx="0" cy="0" r="2.1" fill="#0B3B2E" />
                  </g>

                  <path
                    d="M0 1 C0 -8 -9 -14 -17 -13 C-16.5 -4.5 -9.5 1 0 1 Z"
                    fill="#FBF9F5"
                    fillOpacity="0.95"
                  />
                  <path
                    d="M0 1 C0 -8 9 -14 17 -13 C16.5 -4.5 9.5 1 0 1 Z"
                    fill="#FBF9F5"
                    fillOpacity="0.95"
                  />

                  <path
                    d="M-23 5 H23 C22 19 12 27 0 27 C-12 27 -22 19 -23 5 Z"
                    fill="#D14111"
                    stroke="#FBF9F5"
                    strokeWidth="2"
                    strokeLinejoin="round"
                  />
                  <line x1="-19" y1="5" x2="19" y2="5" stroke="#FBF9F5" strokeWidth="2.4" strokeLinecap="round" />
                  <line x1="-10" y1="30.5" x2="10" y2="30.5" stroke="#D6B87A" strokeWidth="2.4" strokeLinecap="round" />
                </g>

                <defs>
                  <linearGradient id="sp-loader-gold-arc" x1="0" y1="0" x2="280" y2="280" gradientUnits="userSpaceOnUse">
                    <stop stopColor="#FFF0C4" />
                    <stop offset="0.5" stopColor="#D99B38" />
                    <stop offset="1" stopColor="#B84A26" />
                  </linearGradient>
                </defs>
              </>
            )}
          </svg>
        </div>

        <div className="sp-loader-wordmark">{label}</div>

        <div className="sp-loader-tagline">
          {home ? (
            <LoaderTaglineSprig side="start" />
          ) : (
            <span className="sp-loader-tagline-star" aria-hidden="true">&#10048;</span>
          )}
          <span>{tagline}</span>
          {home ? (
            <LoaderTaglineSprig side="end" />
          ) : (
            <span className="sp-loader-tagline-star" aria-hidden="true">&#10048;</span>
          )}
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
