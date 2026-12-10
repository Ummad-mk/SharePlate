import React from 'react';

export function FilterBar({ className = '', children }) {
  return <div className={`sp-filter-bar ${className}`.trim()}>{children}</div>;
}

export function Chip({
  active = false,
  count,
  icon,
  onClick,
  className = '',
  children,
  ...rest
}) {
  return (
    <button
      type="button"
      className={`sp-chip ${className}`.trim()}
      aria-pressed={active}
      onClick={onClick}
      {...rest}
    >
      {icon ? <span aria-hidden="true">{icon}</span> : null}
      <span>{children}</span>
      {typeof count === 'number' ? <span>({count})</span> : null}
    </button>
  );
}

export default FilterBar;
