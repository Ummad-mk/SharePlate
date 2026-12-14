import { useId } from 'react';

function MehrabSpandrelAccent({ side }) {
  return (
    <svg
      className={`sp-mehrab-spandrel sp-mehrab-spandrel--${side}`}
      viewBox="0 0 80 80"
      fill="none"
      aria-hidden="true"
    >
      <path
        d="M2 2 H76 C44 6 22 24 6 68 V2 Z"
        fill="#EDE0CB"
        fillOpacity="0.28"
      />
      <path
        d="M8 8 C26 8 34 18 27 28 C21 24 14 28 10 42"
        stroke="#C28A2E"
        strokeWidth="1.05"
        strokeLinecap="round"
        strokeOpacity="0.65"
      />
      <path
        d="M42 9 C35 12 31 16 28 21"
        stroke="#B88E68"
        strokeWidth="0.9"
        strokeLinecap="round"
        strokeOpacity="0.55"
      />
      <circle cx="16" cy="16" r="3.4" fill="#C4562C" fillOpacity="0.55" />
      <circle cx="16" cy="16" r="1.4" fill="#F8E7C8" />
      <circle cx="29" cy="11" r="1.7" fill="#1E6B7B" fillOpacity="0.5" />
      <circle cx="11" cy="29" r="1.7" fill="#1E6B7B" fillOpacity="0.5" />
      <circle cx="38" cy="16" r="1.4" fill="#C28A2E" fillOpacity="0.6" />
      <circle cx="16" cy="38" r="1.4" fill="#C28A2E" fillOpacity="0.6" />
    </svg>
  );
}

/**
 * Builds an authentic Lahore Mughal ogee (Mehrab) arch SVG path:
 * vertical sides -> smooth convex haunch -> concave flaring ogee apex.
 */
function buildMehrabPath({ x1, x2, yBot, ySpring, peak, r = 10 }) {
  const cx = (x1 + x2) / 2;
  const hw = cx - x1;
  const rise = ySpring - peak;

  // Left half: convex belly up to inflection point, then concave flare into pointed apex
  const lMidX = x1 + hw * 0.56;
  const lMidY = peak + rise * 0.34;

  // Right half: exact mirror image
  const rMidX = x2 - hw * 0.56;
  const rMidY = lMidY;

  return [
    `M ${x1} ${yBot - r}`,
    `L ${x1} ${ySpring}`,
    // Left convex haunch -> inflection point
    `C ${x1} ${ySpring - rise * 0.58}, ${x1 + hw * 0.36} ${peak + rise * 0.44}, ${lMidX} ${lMidY}`,
    // Left concave ogee sweep -> sharp pointed apex
    `C ${x1 + hw * 0.74} ${peak + rise * 0.25}, ${cx - hw * 0.14} ${peak + rise * 0.14}, ${cx} ${peak}`,
    // Right concave ogee sweep -> inflection point
    `C ${cx + hw * 0.14} ${peak + rise * 0.14}, ${x2 - hw * 0.74} ${peak + rise * 0.25}, ${rMidX} ${rMidY}`,
    // Right convex haunch -> right vertical edge
    `C ${x2 - hw * 0.36} ${peak + rise * 0.44}, ${x2} ${ySpring - rise * 0.58}, ${x2} ${ySpring}`,
    `L ${x2} ${yBot - r}`,
    `Q ${x2} ${yBot} ${x2 - r} ${yBot}`,
    `L ${x1 + r} ${yBot}`,
    `Q ${x1} ${yBot} ${x1} ${yBot - r}`,
    'Z',
  ].join(' ');
}

/**
 * Single reusable pointed Mughal Mehrab (ogee) arch image frame for SharePlate.
 * Used across HeritageDonationCard, How SharePlate Works, Role-Based Portals,
 * and any future card or showcase section.
 */
export function MehrabImageFrame({
  src,
  alt = '',
  width = 360,
  height = 240,
  peak = 6,
  shoulder,
  showSpandrels = true,
  className = '',
  children,
}) {
  const rawId = useId().replace(/:/g, '');
  const clipId = `sp-mehrab-img-${rawId}`;
  const pad = 6;
  const ySpring = shoulder != null ? Math.max(shoulder, Math.round(height * 0.24)) : Math.round(height * 0.27);

  const outerPath = buildMehrabPath({
    x1: pad,
    x2: width - pad,
    yBot: height - pad,
    ySpring,
    peak,
    r: 10,
  });

  const innerPath = buildMehrabPath({
    x1: pad + 3.5,
    x2: width - pad - 3.5,
    yBot: height - pad - 3.5,
    ySpring: ySpring + 2,
    peak: peak + 4,
    r: 8,
  });

  return (
    <div className={`sp-mehrab-img-wrap ${className}`.trim()}>
      {showSpandrels ? (
        <>
          <MehrabSpandrelAccent side="start" />
          <MehrabSpandrelAccent side="end" />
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
          strokeWidth="1.45"
        />
        <path
          d={innerPath}
          fill="none"
          stroke="#C28A2E"
          strokeOpacity="0.45"
          strokeWidth="0.85"
        />
      </svg>

      {children}
    </div>
  );
}

export default MehrabImageFrame;
