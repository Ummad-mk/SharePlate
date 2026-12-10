import React from 'react';

export function EmptyState({
  icon,
  title,
  description,
  action,
  compact = false,
  className = '',
}) {
  return (
    <div
      className={`sp-empty ${compact ? 'sp-empty--compact' : ''} ${className}`.trim()}
    >
      {icon ? (
        <div className="sp-empty-icon" aria-hidden="true">
          {icon}
        </div>
      ) : null}
      <h3 className="sp-empty-title">{title}</h3>
      {description ? <p className="sp-empty-desc">{description}</p> : null}
      {action ? <div>{action}</div> : null}
    </div>
  );
}

export default EmptyState;
