import React from 'react';

export function Skeleton({
  width = '100%',
  height = '1rem',
  variant = 'rect',
  className = '',
}) {
  return (
    <div
      className={`sp-skeleton ${
        variant === 'circle' ? 'sp-skeleton--circle' : ''
      } ${className}`.trim()}
      style={{ width, height }}
      aria-hidden="true"
    />
  );
}

export default Skeleton;
