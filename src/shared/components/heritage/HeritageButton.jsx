import { Link } from 'react-router-dom';

function CartoucheCap({ side, variant, appearance = 'default' }) {
  const isPrimary = variant === 'primary';

  if (appearance === 'hero') {
    const fill = isPrimary ? '#D94616' : '#FBF9F4';
    const strokeOuter = isPrimary ? '#FDEEE3' : '#0F3A2E';
    const cornerAccent = isPrimary ? '#FDEEE3' : '#C59A5B';

    return (
      <svg
        className={`sp-hb-cap sp-hb-cap--hero sp-hb-cap--${side}`}
        viewBox="0 0 44 80"
        fill="none"
        preserveAspectRatio="none"
        aria-hidden="true"
      >
        {/* Crisp Mughal cartouche ear lobe flush to straight top/bottom rails */}
        <path
          d="M44 0 H29.5 C26.4 0 24.8 1.9 24.8 5 V7.4 C12.4 11.4 2 24 2 40 C2 56 12.4 68.6 24.8 72.6 V75 C24.8 78.1 26.4 80 29.5 80 H44 Z"
          fill={fill}
        />
        {/* Single clean hairline contour following the entire cartouche */}
        <path
          d="M44 4.5 H31.5 C29.8 4.5 29.2 5.4 29.2 7 V11.4 C17.8 14.5 7.5 25.6 7.5 40 C7.5 54.4 17.8 65.5 29.2 68.6 V73 C29.2 74.6 29.8 75.5 31.5 75.5 H44"
          stroke={strokeOuter}
          strokeWidth="1.25"
          strokeLinejoin="round"
        />
        {/* Top stepped Mughal corner bracket */}
        <path
          d="M32 14.8 H35.2 V8.6 H41.2 M32 10.6 H35.2"
          stroke={cornerAccent}
          strokeWidth="1"
          strokeLinecap="square"
          strokeLinejoin="miter"
        />
        <rect x="35.2" y="8.6" width="2.5" height="2.5" stroke={cornerAccent} strokeWidth="0.9" fill="none" />
        {/* Bottom stepped Mughal corner bracket */}
        <path
          d="M32 65.2 H35.2 V71.4 H41.2 M32 69.4 H35.2"
          stroke={cornerAccent}
          strokeWidth="1"
          strokeLinecap="square"
          strokeLinejoin="miter"
        />
        <rect x="35.2" y="68.9" width="2.5" height="2.5" stroke={cornerAccent} strokeWidth="0.9" fill="none" />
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
 * Bespoke white fork + smiling plate + knife icon matching the hero Donate food cartouche CTA.
 */
export function DonatePlateIcon({ size = 34, color = '#FFFDF9' }) {
  return (
    <svg width={size} height={size} viewBox="0 0 42 36" fill="none" aria-hidden="true">
      {/* Left fork */}
      <path
        d="M5 6.5 V12.5 C5 14.3 6 15.6 7.4 16 V29.5 C7.4 30.2 8 30.8 8.7 30.8 C9.4 30.8 10 30.2 10 29.5 V16 C11.4 15.6 12.4 14.3 12.4 12.5 V6.5"
        stroke={color}
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path d="M8.7 6.5 V12.6" stroke={color} strokeWidth="1.3" strokeLinecap="round" />
      <rect x="7.5" y="16" width="2.4" height="14.5" rx="1.2" fill={color} />
      {/* Center smiling plate */}
      <circle cx="22" cy="18" r="9.8" fill={color} />
      <circle cx="22" cy="14.8" r="1.45" fill="#D94616" />
      <path
        d="M16.2 17.6 C16.9 22.8 27.1 22.8 27.8 17.6"
        stroke="#D94616"
        strokeWidth="1.9"
        strokeLinecap="round"
        fill="none"
      />
      <path
        d="M18 18 C18.5 21.1 25.5 21.1 26 18 Z"
        fill="#D94616"
      />
      {/* Right knife */}
      <path
        d="M34.2 30.2 V6.2 C34.2 5.4 35.1 5.1 35.7 5.7 C37.2 7.3 37.9 11.4 37.4 16.5 L36.1 17.5 V30.2 C36.1 30.7 35.7 31 35.15 31 C34.6 31 34.2 30.7 34.2 30.2 Z"
        fill={color}
      />
    </svg>
  );
}

/**
 * Bespoke emerald magnifying glass with smiling bowl & terracotta dot/handle matching the hero Find food cartouche CTA.
 */
export function FindRosetteIcon({ size = 30 }) {
  return (
    <svg width={size} height={size} viewBox="0 0 36 36" fill="none" aria-hidden="true">
      {/* Handle with dark emerald outline and terracotta core */}
      <path d="M22.2 22.2 L30.8 30.8" stroke="#0F3A2E" strokeWidth="5.4" strokeLinecap="round" />
      <path d="M22.2 22.2 L30.8 30.8" stroke="#D94616" strokeWidth="2.8" strokeLinecap="round" />
      {/* Lens outer rim */}
      <circle cx="15" cy="15" r="9.4" fill="#FBF9F4" stroke="#0F3A2E" strokeWidth="2.35" />
      {/* Inner smiling bowl motif */}
      <circle cx="15" cy="12.2" r="1.75" fill="#D94616" />
      <path
        d="M9.6 15.2 C10.3 20.1 19.7 20.1 20.4 15.2"
        stroke="#0F3A2E"
        strokeWidth="1.9"
        strokeLinecap="round"
        fill="none"
      />
      <path
        d="M11.3 15.5 C11.8 18.4 18.2 18.4 18.7 15.5 Z"
        fill="#0F3A2E"
      />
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

  const flourishColor = variant === 'primary' ? '#FFF4EC' : '#0F3A2E';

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
              <svg className="sp-hb-flourish" width="112" height="12" viewBox="0 0 112 12" fill="none" aria-hidden="true">
                <path d="M2 6 H34 M78 6 H110" stroke={flourishColor} strokeWidth="1" strokeLinecap="round" />
                <path d="M34 6 L37 3.6 H47.5 L50.5 6 L47.5 8.4 H37 Z" stroke={flourishColor} strokeWidth="1" strokeLinejoin="round" />
                <path d="M61.5 6 L64.5 3.6 H75 L78 6 L75 8.4 H64.5 Z" stroke={flourishColor} strokeWidth="1" strokeLinejoin="round" />
                <path d="M56 1.2 L61 6 L56 10.8 L51 6 Z" stroke={flourishColor} strokeWidth="1.05" strokeLinejoin="round" />
                <circle cx="56" cy="6" r="1.45" fill={flourishColor} />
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
