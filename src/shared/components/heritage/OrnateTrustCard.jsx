/**
 * Reusable warm sandstone heritage card with delicate scroll corner flourishes
 * matching SharePlate's Lahore editorial identity.
 */
function CornerFlourish({ corner }) {
  return (
    <svg
      className={`sp-ornate-corner sp-ornate-corner--${corner}`}
      viewBox="0 0 28 28"
      fill="none"
      aria-hidden="true"
    >
      <path
        d="M3 18C3 10.5 6 5.5 13 4C11.2 6.8 11.4 9.2 13.5 10.2C10.5 10.6 8.2 12.6 7.5 16"
        stroke="currentColor"
        strokeWidth="1.15"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M18 3C10.5 3 5.5 6 4 13C6.8 11.2 9.2 11.4 10.2 13.5C10.6 10.5 12.6 8.2 16 7.5"
        stroke="currentColor"
        strokeWidth="1.15"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <circle cx="5.2" cy="5.2" r="1.4" fill="currentColor" />
    </svg>
  );
}

export function OrnateTrustCard({ icon, title, subtitle, className = '' }) {
  return (
    <div className={`sp-ornate-card ${className}`.trim()}>
      <CornerFlourish corner="tl" />
      <CornerFlourish corner="tr" />
      <CornerFlourish corner="bl" />
      <CornerFlourish corner="br" />
      <div className="sp-ornate-card__icon" aria-hidden="true">
        {icon}
      </div>
      <div className="sp-ornate-card__body">
        <div className="sp-ornate-card__title">{title}</div>
        <div className="sp-ornate-card__sub">{subtitle}</div>
      </div>
    </div>
  );
}

export default OrnateTrustCard;
