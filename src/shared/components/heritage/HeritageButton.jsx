import { Link } from 'react-router-dom';

function CartoucheCap({ side, variant }) {
  const isPrimary = variant === 'primary';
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
export function DonatePlateIcon({ size = 34 }) {
  return (
    <svg width={size} height={size} viewBox="0 0 40 36" fill="none" aria-hidden="true">
      {/* Fork left */}
      <path d="M5 5V13C5 14.8 6.4 16 7.5 16V31" stroke="#F8E2B0" strokeWidth="1.5" strokeLinecap="round" />
      <path d="M7.5 5V12.5M10 5V13C10 14.8 8.6 16 7.5 16" stroke="#F8E2B0" strokeWidth="1.5" strokeLinecap="round" />
      {/* Ornate plate */}
      <circle cx="21" cy="18" r="11" stroke="#F8E2B0" strokeWidth="1.35" />
      <circle cx="21" cy="18" r="8.2" stroke="#F8E2B0" strokeWidth="0.9" strokeDasharray="1.8 1.5" />
      <g transform="translate(21 18)">
        {[0, 45, 90, 135, 180, 225, 270, 315].map((deg) => (
          <ellipse
            key={deg}
            cx="0"
            cy="-3.6"
            rx="1.25"
            ry="2.2"
            transform={`rotate(${deg})`}
            fill="#F8E2B0"
            fillOpacity="0.88"
          />
        ))}
        <circle cx="0" cy="0" r="1.5" fill="#B84720" stroke="#F8E2B0" strokeWidth="0.7" />
      </g>
      {/* Knife right */}
      <path d="M35.5 31V5C37.2 7 37.5 12 37.2 16.5L35.5 18" stroke="#F8E2B0" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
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
      <path d="M23.5 23.5L31.5 31.5" stroke="#9C3F1E" strokeWidth="3.2" strokeLinecap="round" />
      <path d="M23.5 23.5L31.5 31.5" stroke="#D97C52" strokeWidth="1.2" strokeLinecap="round" />
      {/* Rim */}
      <circle cx="16" cy="16" r="10.2" fill="#FFFDF8" stroke="#9C3F1E" strokeWidth="2.1" />
      <circle cx="16" cy="16" r="8.2" stroke="#C89B62" strokeWidth="0.8" />
      {/* 8-petal rosette inside lens */}
      <g transform="translate(16 16)">
        {[0, 45, 90, 135, 180, 225, 270, 315].map((deg) => (
          <ellipse
            key={deg}
            cx="0"
            cy="-3.9"
            rx="1.45"
            ry="2.6"
            transform={`rotate(${deg})`}
            fill="#C4562C"
            fillOpacity="0.85"
          />
        ))}
        <circle cx="0" cy="0" r="1.9" fill="#F6D9A0" stroke="#9C3F1E" strokeWidth="0.8" />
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
    subtitle ? 'sp-hb--with-sub' : '',
    fullWidth ? 'sp-hb--full' : '',
    className,
  ]
    .filter(Boolean)
    .join(' ');

  const inner = (
    <>
      <CartoucheCap side="start" variant={variant} />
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
          </span>
        </span>
      </span>
      <CartoucheCap side="end" variant={variant} />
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
