import React from 'react';

export function KashiFrieze({ size = 'md', className = '' }) {
  return (
    <div
      className={`sp-kashi-frieze ${size === 'sm' ? 'sp-kashi-frieze--sm' : ''} ${className}`.trim()}
      aria-hidden="true"
    />
  );
}

export default KashiFrieze;
