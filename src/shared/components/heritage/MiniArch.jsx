import { useId } from 'react';

/**
 * Exact 4-centered Mughal ogee arch path matching SharePlate's card & closeup reference:
 * tall vertical walls -> wide rounded quarter-ellipse shoulders -> gentle concave sweep -> crisp central peak.
 */
export function buildMiniArchPath({ x1, x2, yBot, ySpring, peak, r = 4 }) {
  const cx = (x1 + x2) / 2;
  const hw = cx - x1;
  const rise = ySpring - peak;

  // Shoulder inflection point: ~44% across half-width, ~22% below peak
  const lMidX = x1 + hw * 0.44;
  const lMidY = peak + rise * 0.22;
  const rMidX = x2 - hw * 0.44;
  const rMidY = lMidY;

  return [
    `M ${x1} ${yBot - r}`,
    `L ${x1} ${ySpring}`,
    // Left wide rounded shoulder (vertical tangent -> smooth quarter-ellipse sweep)
    `C ${x1} ${ySpring - rise * 0.48}, ${x1 + hw * 0.16} ${peak + rise * 0.30}, ${lMidX} ${lMidY}`,
    // Left gentle concave ogee sweep -> sharp lotus apex
    `C ${x1 + hw * 0.68} ${peak + rise * 0.16}, ${cx - hw * 0.16} ${peak + rise * 0.14}, ${cx} ${peak}`,
    // Right gentle concave ogee sweep -> inflection point
    `C ${cx + hw * 0.16} ${peak + rise * 0.14}, ${x2 - hw * 0.68} ${peak + rise * 0.16}, ${rMidX} ${rMidY}`,
    // Right wide rounded shoulder -> right vertical edge
    `C ${x2 - hw * 0.16} ${peak + rise * 0.30}, ${x2} ${ySpring - rise * 0.48}, ${x2} ${ySpring}`,
    `L ${x2} ${yBot - r}`,
    `Q ${x2} ${yBot} ${x2 - r} ${yBot}`,
    `L ${x1 + r} ${yBot}`,
    `Q ${x1} ${yBot} ${x1} ${yBot - r}`,
    'Z',
  ].join(' ');
}

export function MiniArchSpandrel({ side = 'start' }) {
  return (
    <svg
      className={`sp-mehrab-spandrel sp-mehrab-spandrel--${side}`}
      viewBox="0 0 100 100"
      fill="none"
      aria-hidden="true"
    >
      {/* Corner trefoil / fleur-de-lis leaf pointing diagonally to top-left */}
      <path
        d="M21 21 C18 16 14 14 13 13 C14 14 16 18 21 21 Z"
        fill="#C9B7A0"
      />
      <path
        d="M21 21 L12 12 C14.8 12.2 17.5 13 18.8 15 C19.5 13.8 21 12.8 22.8 13.2 C21.8 15.2 21.5 17.5 22.5 19.5 C20.8 20.5 19 20.8 17.5 21.8 C16.2 20.2 14 19.2 12 18.5 C14.2 18.2 16 19 17.2 19.5"
        fill="#CBB9A2"
        fillOpacity="0.9"
      />

      {/* Horizontal S-scroll vine flowing rightward */}
      <path
        d="M34 30 C41 34 48 31 50 24 C52 17 44 13 38 17 C33 20 35 26 40 25"
        stroke="#C5B197"
        strokeWidth="1.25"
        strokeLinecap="round"
      />
      <path
        d="M50 24 C55 18 63 14 70 17 C76 20 75 27 69 27 C65 27 63 23 66 20"
        stroke="#C5B197"
        strokeWidth="1.2"
        strokeLinecap="round"
      />
      {/* Right sweeping tapered tip leaf */}
      <path
        d="M72 19 C78 15 84 15 90 14 C85 18 81 21 75 22 C74 20.8 73 20 72 19 Z"
        fill="#CBB9A2"
      />
      {/* Small upper vine leaf */}
      <path
        d="M44 16 C45 11 49 9 52 11 C49 13.5 47 15.5 44 16 Z"
        fill="#D6BCA6"
      />
      {/* Inner curl leaf */}
      <path
        d="M54 21 C57 25 56 29 53 31 C52 28 52 24 54 21 Z"
        fill="#D6BCA6"
      />

      {/* Vertical S-scroll vine flowing downward (symmetric mirror) */}
      <path
        d="M30 34 C34 41 31 48 24 50 C17 52 13 44 17 38 C20 33 26 35 25 40"
        stroke="#C5B197"
        strokeWidth="1.25"
        strokeLinecap="round"
      />
      <path
        d="M24 50 C18 55 14 63 17 70 C20 76 27 75 27 69 C27 65 23 63 20 66"
        stroke="#C5B197"
        strokeWidth="1.2"
        strokeLinecap="round"
      />
      {/* Bottom sweeping tapered tip leaf */}
      <path
        d="M19 72 C15 78 15 84 14 90 C18 85 21 81 22 75 C20.8 74 20 73 19 72 Z"
        fill="#CBB9A2"
      />
      {/* Small left vine leaf */}
      <path
        d="M16 44 C11 45 9 49 11 52 C13.5 49 15.5 47 16 44 Z"
        fill="#D6BCA6"
      />
      {/* Inner curl leaf */}
      <path
        d="M21 54 C25 57 29 56 31 53 C28 52 24 52 21 54 Z"
        fill="#D6BCA6"
      />

      {/* Small diagonal accent sprig below-right of flower */}
      <path
        d="M31 31 C34 34 36 37 37 40 C34 39 31 37 30 34 Z"
        fill="#CBB9A2"
        fillOpacity="0.88"
      />

      {/* Central 8-petal terracotta-peach rosette flower with cream ring & espresso dot */}
      <g transform="translate(27 27)">
        {[0, 45, 90, 135, 180, 225, 270, 315].map((deg) => (
          <ellipse
            key={deg}
            cx="0"
            cy="-6"
            rx="2.1"
            ry="4"
            transform={`rotate(${deg})`}
            fill="#C97353"
            fillOpacity="0.86"
          />
        ))}
        <circle cx="0" cy="0" r="2.8" fill="#F8E7C8" />
        <circle cx="0" cy="0" r="1.45" fill="#4E2A1A" />
      </g>
    </svg>
  );
}

/**
 * Reusable MiniArch component — exact match to the rounded-shoulder Mughal ogee arch
 * with double hairline border and delicate 8-petal floral corner spandrels.
 */
export function MiniArch({
  src,
  alt = '',
  width = 360,
  height = 240,
  showSpandrels = true,
  className = '',
  children,
}) {
  const rawId = useId().replace(/:/g, '');
  const clipId = `sp-mini-arch-${rawId}`;
  const pad = 6;
  const ySpring = Math.round(height * 0.44);
  const peak = 10;

  const outerPath = buildMiniArchPath({
    x1: pad,
    x2: width - pad,
    yBot: height - pad,
    ySpring,
    peak,
    r: 4,
  });

  const innerPath = buildMiniArchPath({
    x1: pad + 3.5,
    x2: width - pad - 3.5,
    yBot: height - pad - 3.5,
    ySpring: ySpring + 1.5,
    peak: peak + 4,
    r: 3,
  });

  return (
    <div className={`sp-mehrab-img-wrap sp-mini-arch ${className}`.trim()}>
      {showSpandrels ? (
        <>
          <MiniArchSpandrel side="start" />
          <MiniArchSpandrel side="end" />
        </>
      ) : null}

      <svg
        className="sp-mehrab-img-svg"
        viewBox={`0 0 ${width} ${height}`}
        preserveAspectRatio="xMidYMid slice"
        role={alt ? 'img' : undefined}
        aria-label={alt || undefined}
        aria-hidden={alt ? undefined : 'true'}
      >
        <defs>
          <clipPath id={clipId}>
            <path d={outerPath} />
          </clipPath>
        </defs>
        {src ? (
          <image
            href={src}
            width={width}
            height={height}
            preserveAspectRatio="xMidYMid slice"
            clipPath={`url(#${clipId})`}
            style={{ imageRendering: 'auto' }}
          />
        ) : null}
        <path
          d={outerPath}
          fill="none"
          stroke="#C2AA8A"
          strokeWidth="1.4"
        />
        <path
          d={innerPath}
          fill="none"
          stroke="#D6C2A5"
          strokeOpacity="0.8"
          strokeWidth="0.85"
        />
      </svg>

      {children}
    </div>
  );
}

/**
 * Corner spandrel ornament matching MiniArch's exact 8-petal terracotta-peach
 * rosette flower and symmetrical S-scroll vines across heritage cards.
 */
export function MiniArchCorner({ className = '', corner = 'tl' }) {
  const classes = [className, corner ? `${className}--${corner}` : '']
    .filter(Boolean)
    .join(' ');

  return (
    <svg
      className={classes}
      viewBox="0 0 100 100"
      fill="none"
      aria-hidden="true"
    >
      {/* Corner trefoil / fleur-de-lis leaf pointing diagonally to top-left */}
      <path d="M21 21 C18 16 14 14 13 13 C14 14 16 18 21 21 Z" fill="#C9B7A0" />
      <path
        d="M21 21 L12 12 C14.8 12.2 17.5 13 18.8 15 C19.5 13.8 21 12.8 22.8 13.2 C21.8 15.2 21.5 17.5 22.5 19.5 C20.8 20.5 19 20.8 17.5 21.8 C16.2 20.2 14 19.2 12 18.5 C14.2 18.2 16 19 17.2 19.5"
        fill="#CBB9A2"
        fillOpacity="0.9"
      />
      {/* Horizontal S-scroll vine flowing rightward */}
      <path
        d="M34 30 C41 34 48 31 50 24 C52 17 44 13 38 17 C33 20 35 26 40 25"
        stroke="#C5B197"
        strokeWidth="1.25"
        strokeLinecap="round"
      />
      <path
        d="M50 24 C55 18 63 14 70 17 C76 20 75 27 69 27 C65 27 63 23 66 20"
        stroke="#C5B197"
        strokeWidth="1.2"
        strokeLinecap="round"
      />
      <path d="M72 19 C78 15 84 15 90 14 C85 18 81 21 75 22 C74 20.8 73 20 72 19 Z" fill="#CBB9A2" />
      <path d="M44 16 C45 11 49 9 52 11 C49 13.5 47 15.5 44 16 Z" fill="#D6BCA6" />
      <path d="M54 21 C57 25 56 29 53 31 C52 28 52 24 54 21 Z" fill="#D6BCA6" />
      {/* Vertical S-scroll vine flowing downward */}
      <path
        d="M30 34 C34 41 31 48 24 50 C17 52 13 44 17 38 C20 33 26 35 25 40"
        stroke="#C5B197"
        strokeWidth="1.25"
        strokeLinecap="round"
      />
      <path
        d="M24 50 C18 55 14 63 17 70 C20 76 27 75 27 69 C27 65 23 63 20 66"
        stroke="#C5B197"
        strokeWidth="1.2"
        strokeLinecap="round"
      />
      <path d="M19 72 C15 78 15 84 14 90 C18 85 21 81 22 75 C20.8 74 20 73 19 72 Z" fill="#CBB9A2" />
      <path d="M16 44 C11 45 9 49 11 52 C13.5 49 15.5 47 16 44 Z" fill="#D6BCA6" />
      <path d="M21 54 C25 57 29 56 31 53 C28 52 24 52 21 54 Z" fill="#D6BCA6" />
      <path d="M31 31 C34 34 36 37 37 40 C34 39 31 37 30 34 Z" fill="#CBB9A2" fillOpacity="0.88" />
      {/* Central 8-petal terracotta-peach rosette flower */}
      <g transform="translate(27 27)">
        {[0, 45, 90, 135, 180, 225, 270, 315].map((deg) => (
          <ellipse
            key={deg}
            cx="0"
            cy="-6"
            rx="2.1"
            ry="4"
            transform={`rotate(${deg})`}
            fill="#C97353"
            fillOpacity="0.86"
          />
        ))}
        <circle cx="0" cy="0" r="2.8" fill="#F8E7C8" />
        <circle cx="0" cy="0" r="1.45" fill="#4E2A1A" />
      </g>
    </svg>
  );
}

export default MiniArch;
