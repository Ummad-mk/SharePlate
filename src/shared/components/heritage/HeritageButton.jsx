import { Link } from 'react-router-dom';

function PrimaryCapOrnament({ side }) {
  return (
    <svg
      className={`sp-hb-orn sp-hb-orn--${side}`}
      viewBox="0 0 28 40"
      fill="none"
      aria-hidden="true"
    >
      {/* Rosette floret */}
      <circle cx="8" cy="20" r="2.2" fill="#F2CF88" />
      <circle cx="8" cy="14.6" r="1.3" fill="#F2CF88" fillOpacity="0.88" />
      <circle cx="8" cy="25.4" r="1.3" fill="#F2CF88" fillOpacity="0.88" />
      <circle cx="13" cy="17.2" r="1.2" fill="#F2CF88" fillOpacity="0.85" />
      <circle cx="13" cy="22.8" r="1.2" fill="#F2CF88" fillOpacity="0.85" />
      {/* Tiny corner leaf sprigs */}
      <path d="M12 6 C17 6 20 9 22 12" stroke="#F2CF88" strokeWidth="1" strokeLinecap="round" strokeOpacity="0.8" />
      <path d="M12 34 C17 34 20 31 22 28" stroke="#F2CF88" strokeWidth="1" strokeLinecap="round" strokeOpacity="0.8" />
      <circle cx="18" cy="8.5" r="1.3" fill="#F2CF88" fillOpacity="0.8" />
      <circle cx="18" cy="31.5" r="1.3" fill="#F2CF88" fillOpacity="0.8" />
    </svg>
  );
}

function OutlineCapOrnament({ side }) {
  return (
    <svg
      className={`sp-hb-orn sp-hb-orn--${side}`}
      viewBox="0 0 24 40"
      fill="none"
      aria-hidden="true"
    >
      <path d="M16 6 C11 8 8 11 6 15" stroke="#C48F58" strokeWidth="1" strokeLinecap="round" strokeOpacity="0.75" />
      <path d="M16 34 C11 32 8 29 6 25" stroke="#C48F58" strokeWidth="1" strokeLinecap="round" strokeOpacity="0.75" />
      <circle cx="10.5" cy="9.5" r="1.5" fill="#C48F58" fillOpacity="0.72" />
      <circle cx="10.5" cy="30.5" r="1.5" fill="#C48F58" fillOpacity="0.72" />
      <circle cx="6.5" cy="20" r="1.2" fill="#C48F58" fillOpacity="0.5" />
    </svg>
  );
}

/**
 * Reusable ornate Mughal heritage pill button matching SharePlate's terracotta & gold aesthetic.
 * Renders as a React Router <Link> when `to` is passed, otherwise a <button>.
 */
export function HeritageButton({
  variant = 'primary',
  size = 'md',
  to,
  icon,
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
    fullWidth ? 'sp-hb--full' : '',
    className,
  ]
    .filter(Boolean)
    .join(' ');

  const Ornament = variant === 'primary' ? PrimaryCapOrnament : OutlineCapOrnament;
  const showOrnaments = size !== 'sm';

  const inner = (
    <>
      <span className="sp-hb-inner-ring" aria-hidden="true" />
      {showOrnaments ? <Ornament side="start" /> : null}
      <span className="sp-hb-content">
        {icon ? (
          <span className="sp-hb-icon" aria-hidden="true">
            {icon}
          </span>
        ) : null}
        <span className="sp-hb-label">{children}</span>
      </span>
      {showOrnaments ? <Ornament side="end" /> : null}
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
