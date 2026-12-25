import { MiniArchCorner } from './MiniArch.jsx';

/**
 * Reusable warm sandstone heritage card with Mughal mini-arch corner ornaments
 * matching SharePlate's Lahore editorial identity.
 */
export function OrnateTrustCard({ icon, title, subtitle, className = '' }) {
  return (
    <div className={`sp-ornate-card ${className}`.trim()}>
      <MiniArchCorner className="sp-ornate-corner" corner="tl" />
      <MiniArchCorner className="sp-ornate-corner" corner="tr" />
      <MiniArchCorner className="sp-ornate-corner" corner="bl" />
      <MiniArchCorner className="sp-ornate-corner" corner="br" />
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
