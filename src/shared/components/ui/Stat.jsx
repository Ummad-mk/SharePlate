import React from 'react';

export function StatGrid({ className = '', children }) {
  return <div className={`sp-stat-grid ${className}`.trim()}>{children}</div>;
}

export function Stat({
  label,
  value,
  icon,
  tone = 'green',
  demo = false,
  className = '',
}) {
  return (
    <div className={`sp-stat ${className}`.trim()}>
      {icon ? (
        <div className={`sp-stat-icon sp-stat-icon--${tone}`} aria-hidden="true">
          {icon}
        </div>
      ) : null}
      <div>
        <div className="sp-stat-value">{value}</div>
        <div className="sp-stat-label">
          {label}
          {demo ? <span className="sp-stat-demo">(Sample data)</span> : null}
        </div>
      </div>
    </div>
  );
}

export default Stat;
