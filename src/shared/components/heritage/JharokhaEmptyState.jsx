import React from 'react';
import { JaliDivider } from './JaliDivider.jsx';

export function JharokhaEmptyState({
  icon,
  title,
  description,
  action,
  className = '',
}) {
  return (
    <div className={`sp-jharokha-empty ${className}`.trim()}>
      <div className="sp-jharokha-window" aria-hidden="true">
        {icon}
      </div>
      <h3 className="sp-empty-title">{title}</h3>
      {description ? <p className="sp-empty-desc">{description}</p> : null}
      <JaliDivider />
      {action ? <div>{action}</div> : null}
    </div>
  );
}

export default JharokhaEmptyState;
