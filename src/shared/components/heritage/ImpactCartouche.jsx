/**
 * Reusable Mughal bracketed cartouche stat frame for the terracotta Impact Band.
 */
function CartoucheBracket({ side }) {
  return (
    <svg
      className={`sp-cartouche-bracket sp-cartouche-bracket--${side}`}
      viewBox="0 0 28 96"
      fill="none"
      aria-hidden="true"
    >
      <path
        d="M26 4 C16 6 12 16 12 26 C12 36 8 42 2 48 C8 54 12 60 12 70 C12 80 16 90 26 92"
        stroke="#F2C97D"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M26 9 C19 11 16 19 16 27 C16 36 12 42 7 48 C12 54 16 60 16 69 C16 77 19 85 26 87"
        stroke="#F2C97D"
        strokeWidth="0.75"
        strokeOpacity="0.6"
        strokeLinecap="round"
      />
      <circle cx="3" cy="48" r="2" fill="#F2C97D" />
    </svg>
  );
}

export function ImpactCartouche({
  value,
  label,
  leftIcon,
  rightIcon,
  className = '',
}) {
  return (
    <div className={`sp-cartouche ${className}`.trim()}>
      <CartoucheBracket side="start" />
      <div className="sp-cartouche-inner">
        {leftIcon ? (
          <span className="sp-cartouche-icon" aria-hidden="true">
            {leftIcon}
          </span>
        ) : null}
        <div className="sp-cartouche-center">
          <div className="sp-cartouche-value tabular-nums">{value}</div>
          <div className="sp-cartouche-label">{label}</div>
        </div>
        {rightIcon ? (
          <span className="sp-cartouche-icon" aria-hidden="true">
            {rightIcon}
          </span>
        ) : null}
      </div>
      <CartoucheBracket side="end" />
    </div>
  );
}

export default ImpactCartouche;
