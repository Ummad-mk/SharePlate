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
      viewBox="0 0 88 88"
      fill="none"
      aria-hidden="true"
    >
      {/* Delicate outer vine curls hugging the top & side border */}
      <path
        d="M6 72 C6 42 14 22 28 14 C36 9 48 6 72 6"
        stroke="#C7B299"
        strokeWidth="0.9"
        strokeOpacity="0.65"
        strokeLinecap="round"
      />
      <path
        d="M12 52 C14 38 22 30 34 26"
        stroke="#BFA78A"
        strokeWidth="0.9"
        strokeOpacity="0.72"
        strokeLinecap="round"
      />
      <path
        d="M52 12 C38 14 30 22 26 34"
        stroke="#BFA78A"
        strokeWidth="0.9"
        strokeOpacity="0.72"
        strokeLinecap="round"
      />
      {/* Curling side buds */}
      <path
        d="M10 38 C16 36 18 39 14 43"
        stroke="#BFA78A"
        strokeWidth="0.85"
        strokeLinecap="round"
      />
      <path
        d="M38 10 C36 16 39 18 43 14"
        stroke="#BFA78A"
        strokeWidth="0.85"
        strokeLinecap="round"
      />
      {/* Tiny terracotta leaves */}
      <ellipse cx="32" cy="14" rx="2.6" ry="1.4" transform="rotate(-24 32 14)" fill="#D29F7C" fillOpacity="0.72" />
      <ellipse cx="14" cy="32" rx="2.6" ry="1.4" transform="rotate(114 14 32)" fill="#D29F7C" fillOpacity="0.72" />
      <ellipse cx="28" cy="28" rx="2.3" ry="1.2" transform="rotate(45 28 28)" fill="#C48F68" fillOpacity="0.65" />
      {/* Central 8-petal terracotta rosette flower */}
      <g transform="translate(18 18)">
        {[0, 45, 90, 135, 180, 225, 270, 315].map((deg) => (
          <ellipse
            key={deg}
            cx="0"
            cy="-5.2"
            rx="2.1"
            ry="3.6"
            transform={`rotate(${deg})`}
            fill="#C96D4B"
            fillOpacity="0.78"
          />
        ))}
        <circle cx="0" cy="0" r="2.6" fill="#F6DFB8" stroke="#A85334" strokeWidth="0.7" />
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

export default MiniArch;
