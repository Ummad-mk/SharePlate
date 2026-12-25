import { Link } from 'react-router-dom';

function CartoucheCap({ side, variant, appearance = 'default' }) {
  const isPrimary = variant === 'primary';

  if (appearance === 'hero') {
    const fill = isPrimary ? '#D14111' : '#FFFFFF';
    const strokeOuter = isPrimary ? '#FFE0D4' : '#0B3B2E';
    const strokeInner = isPrimary ? '#FFF3ED' : '#125241';
    const accent = isPrimary ? '#FFE0D4' : '#D14111';

    return (
      <svg
        className={`sp-hb-cap sp-hb-cap--hero sp-hb-cap--${side}`}
        viewBox="0 0 46 80"
        fill="none"
        preserveAspectRatio="none"
        aria-hidden="true"
      >
        {/* Stepped Mughal shoulder + broad semicircular end lobe flush to top/bottom rails */}
        <path
          d="M46 0 H29 V8.5 H21 C11 13.5 3.5 25.5 3.5 40 C3.5 54.5 11 66.5 21 71.5 H29 V80 H46 Z"
          fill={fill}
        />
        {/* Outer gold / ochre contour */}
        <path
          d="M46 0.85 H29 V8.5 H21 C11 13.5 3.5 25.5 3.5 40 C3.5 54.5 11 66.5 21 71.5 H29 V79.15 H46"
          stroke={strokeOuter}
          strokeWidth="1.65"
          strokeLinejoin="miter"
        />
        {/* Inner parallel contour */}
        <path
          d="M46 5.5 H32.5 V12.5 H22.5 C13.8 16.8 7.5 27.5 7.5 40 C7.5 52.5 13.8 63.2 22.5 67.5 H32.5 V74.5 H46"
          stroke={strokeInner}
          strokeWidth="1"
          strokeOpacity={isPrimary ? 0.9 : 0.72}
        />
        {isPrimary ? (
          <>
            {/* Corner geometric interlocking fretwork triangles inside top & bottom corners */}
            <path
              d="M35 8 H43 M35 12 H41 M39 8 V16 M35 8 V12 M35 72 H43 M35 68 H41 M39 72 V64 M35 72 V68"
              stroke={accent}
              strokeWidth="0.85"
              strokeOpacity="0.85"
            />
            {/* Radiating filigree lotus fan inside the curved lobe */}
            <g transform="translate(14 40)">
              <path d="M-4 0 C-1 -5 2 -9 7 -11 C4 -5 4 -1 6 0 C4 1 4 5 7 11 C2 9 -1 5 -4 0 Z" stroke={accent} strokeWidth="0.95" strokeOpacity="0.85" fill={accent} fillOpacity="0.18" />
              <path d="M-2 0 C1 -2 5 -3 9 0 C5 3 1 2 -2 0 Z" fill={accent} fillOpacity="0.8" />
            </g>
          </>
        ) : (
          <>
            {/* Delicate floral vine dots tucked inside the ivory curved lobe */}
            <g transform="translate(15 40)">
              <circle cx="-1" cy="-16" r="1.6" fill={accent} fillOpacity="0.78" />
              <circle cx="-4" cy="-9" r="1.4" fill="#C49A5A" fillOpacity="0.82" />
              <circle cx="-5.5" cy="0" r="2.1" fill={accent} fillOpacity="0.85" />
              <circle cx="-4" cy="9" r="1.4" fill="#C49A5A" fillOpacity="0.82" />
              <circle cx="-1" cy="16" r="1.6" fill={accent} fillOpacity="0.78" />
              <path
                d="M1 -22 C-4 -14 -7 -7 -7 0 C-7 7 -4 14 1 22"
                stroke="#C49A5A"
                strokeWidth="0.8"
                strokeOpacity="0.7"
              />
            </g>
            {/* Subtle warm tracery arch inside the inner shoulder */}
            <path
              d="M27 16 C33 22 37 30 37 40 C37 50 33 58 27 64"
              stroke="#C9B08A"
              strokeWidth="0.9"
              strokeOpacity="0.45"
              fill="none"
            />
          </>
        )}
      </svg>
    );
  }

  const fill = isPrimary ? '#B84720' : '#FFFDF8';
  const strokeOuter = isPrimary ? '#DFB460' : '#B89B74';
  const strokeInner = isPrimary ? '#F4D594' : '#C96843';
  const accent = isPrimary ? '#F2CD7E' : '#C4562C';

  return (
    <svg
      className={`sp-hb-cap sp-hb-cap--${side}`}
      viewBox="0 0 36 72"
      fill="none"
      preserveAspectRatio="none"
      aria-hidden="true"
    >
      {/* Filled scalloped Mughal bracket body matching straight top/bottom rails */}
      <path
        d="M36 2 H24 C21 2 19 4 19 7 C19 13 13 20 8 24 C4 28 2 32 2 36 C2 40 4 44 8 48 C13 52 19 59 19 65 C19 68 21 70 24 70 H36 Z"
        fill={fill}
      />
      {/* Outer hairline border */}
      <path
        d="M36 2 H24 C21 2 19 4 19 7 C19 13 13 20 8 24 C4 28 2 32 2 36 C2 40 4 44 8 48 C13 52 19 59 19 65 C19 68 21 70 24 70 H36"
        stroke={strokeOuter}
        strokeWidth="1.6"
        strokeLinejoin="round"
      />
      {/* Inner hairline border */}
      <path
        d="M36 6 H25 C23 6 22 7.5 22 9.5 C22 16 16 23 11 27 C8 30 6 33 6 36 C6 39 8 42 11 45 C16 49 22 56 22 62.5 C22 64.5 23 66 25 66 H36"
        stroke={strokeInner}
        strokeWidth="1"
        strokeOpacity={isPrimary ? 0.85 : 0.72}
        strokeDasharray={isPrimary ? undefined : '2.2 1.8'}
      />
      {/* Delicate Mughal corner lattice diamonds */}
      <path
        d="M27 8 L30 11 L27 14 L24 11 Z M27 58 L30 61 L27 64 L24 61 Z"
        stroke={accent}
        strokeWidth="0.9"
        strokeOpacity={isPrimary ? 0.8 : 0.6}
      />
      {/* Pointed lotus finial floret centered in the bracket tip */}
      <g transform="translate(13 36)">
        <circle cx="0" cy="0" r="2" fill={accent} fillOpacity={isPrimary ? 0.92 : 0.8} />
        <ellipse cx="0" cy="-4.6" rx="1.2" ry="2.6" fill={accent} fillOpacity={isPrimary ? 0.8 : 0.65} />
        <ellipse cx="0" cy="4.6" rx="1.2" ry="2.6" fill={accent} fillOpacity={isPrimary ? 0.8 : 0.65} />
        <ellipse cx="-3.8" cy="0" rx="2.2" ry="1.1" fill={accent} fillOpacity={isPrimary ? 0.72 : 0.58} />
      </g>
    </svg>
  );
}

/**
 * Bespoke gold/cream fork + floral rosette plate + knife icon matching the reference primary CTA.
 */
export function DonatePlateIcon({ size = 34, color = '#FFFDF5' }) {
  return (
    <svg width={size} height={size} viewBox="0 0 42 36" fill="none" aria-hidden="true">
      {/* Fork left */}
      <path d="M4.5 5.5V13C4.5 15 6 16.3 7.2 16.5V30.5" stroke={color} strokeWidth="1.5" strokeLinecap="round" />
      <path d="M7.2 5.5V12.5M9.9 5.5V13C9.9 15 8.4 16.3 7.2 16.5" stroke={color} strokeWidth="1.5" strokeLinecap="round" />
      {/* Ornate plate */}
      <circle cx="22" cy="18" r="11.5" stroke={color} strokeWidth="1.45" />
      <circle cx="22" cy="18" r="8.6" stroke={color} strokeWidth="0.85" strokeDasharray="1.8 1.5" />
      <g transform="translate(22 18)">
        {[0, 45, 90, 135, 180, 225, 270, 315].map((deg) => (
          <ellipse
            key={deg}
            cx="0"
            cy="-3.8"
            rx="1.25"
            ry="2.3"
            transform={`rotate(${deg})`}
            fill={color}
            fillOpacity="0.92"
          />
        ))}
        <circle cx="0" cy="0" r="1.6" fill="#BC2F21" stroke={color} strokeWidth="0.75" />
      </g>
      {/* Knife right */}
      <path d="M36.5 30.5V5.5C38.4 7.5 38.8 12.5 38.4 17L36.5 18.5" stroke={color} strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

/**
 * Bespoke terracotta magnifying glass framing an 8-petal floral rosette matching the reference outline CTA.
 */
export function FindRosetteIcon({ size = 30 }) {
  return (
    <svg width={size} height={size} viewBox="0 0 36 36" fill="none" aria-hidden="true">
      {/* Handle */}
      <path d="M23 23L31.5 31.5" stroke="#5A2210" strokeWidth="3.8" strokeLinecap="round" />
      <path d="M23 23L31.5 31.5" stroke="#BD4A25" strokeWidth="2.1" strokeLinecap="round" />
      {/* Rim */}
      <circle cx="15.5" cy="15.5" r="10.4" fill="#FFFDF8" stroke="#5A2210" strokeWidth="1.2" />
      <circle cx="15.5" cy="15.5" r="9.6" stroke="#BD4A25" strokeWidth="1.8" />
      <circle cx="15.5" cy="15.5" r="7.4" stroke="#B58D53" strokeWidth="0.75" />
      {/* 8-petal rosette inside lens */}
      <g transform="translate(15.5 15.5)">
        {[0, 45, 90, 135, 180, 225, 270, 315].map((deg) => (
          <ellipse
            key={deg}
            cx="0"
            cy="-3.6"
            rx="1.4"
            ry="2.5"
            transform={`rotate(${deg})`}
            fill="#C4562C"
            stroke="#6E2912"
            strokeWidth="0.45"
          />
        ))}
        <circle cx="0" cy="0" r="1.9" fill="#F2C97D" stroke="#6E2912" strokeWidth="0.7" />
      </g>
    </svg>
  );
}

/**
 * Reusable scalloped Mughal cartouche HeritageButton.
 * Renders as React Router <Link> when `to` is passed, otherwise <button>.
 */
export function HeritageButton({
  variant = 'primary',
  size = 'md',
  appearance = 'default',
  flourish = false,
  to,
  icon,
  subtitle,
  fullWidth = false,
  type = 'button',
  className = '',
  children,
  ...rest
}) {
  const classes = [
    'sp-hb',
    `sp-hb--${variant}`,
    `sp-hb--${size}`,
    appearance !== 'default' ? `sp-hb--${appearance}` : '',
    subtitle ? 'sp-hb--with-sub' : '',
    fullWidth ? 'sp-hb--full' : '',
    className,
  ]
    .filter(Boolean)
    .join(' ');

  const flourishColor = variant === 'primary' ? '#FFE0D4' : '#D14111';

  const inner = (
    <>
      <CartoucheCap side="start" variant={variant} appearance={appearance} />
      <span className="sp-hb-mid">
        <span className="sp-hb-mid-rails" aria-hidden="true" />
        <span className="sp-hb-content">
          {icon ? (
            <span className="sp-hb-icon" aria-hidden="true">
              {icon}
            </span>
          ) : null}
          <span className="sp-hb-text-stack">
            <span className="sp-hb-label">{children}</span>
            {subtitle ? <span className="sp-hb-sub">{subtitle}</span> : null}
            {flourish ? (
              <svg className="sp-hb-flourish" width="84" height="9" viewBox="0 0 84 9" fill="none" aria-hidden="true">
                <path d="M2 4.5 H26 C29 1.5 32 7.5 36 4.5 H48 C52 7.5 55 1.5 58 4.5 H82" stroke={flourishColor} strokeWidth="0.85" strokeOpacity="0.85" strokeLinecap="round" />
                <path d="M42 1 L45 4.5 L42 8 L39 4.5 Z" fill={flourishColor} fillOpacity="0.95" />
                <circle cx="33" cy="4.5" r="1" fill={flourishColor} />
                <circle cx="51" cy="4.5" r="1" fill={flourishColor} />
                <circle cx="22" cy="4.5" r="0.8" fill={flourishColor} fillOpacity="0.7" />
                <circle cx="62" cy="4.5" r="0.8" fill={flourishColor} fillOpacity="0.7" />
              </svg>
            ) : null}
          </span>
        </span>
      </span>
      <CartoucheCap side="end" variant={variant} appearance={appearance} />
    </>
  );

  if (to) {
    return (
      <Link to={to} className={classes} {...rest}>
        {inner}
      </Link>
    );
  }

  return (
    <button type={type} className={classes} {...rest}>
      {inner}
    </button>
  );
}

export default HeritageButton;
