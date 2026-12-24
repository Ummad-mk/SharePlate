import React from 'react';

export function BilingualStamp({ area = 'Lahore', className = '' }) {
  return (
    <span className={`sp-bilingual-stamp ${className}`.trim()}>
      <span className="sp-bilingual-stamp__dot" aria-hidden="true" />
      <span>{area}</span>
    </span>
  );
}

export default BilingualStamp;
