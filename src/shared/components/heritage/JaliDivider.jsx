import React from 'react';
import { FloralRosette } from './FloralRosette.jsx';

export function JaliDivider({ className = '' }) {
  return (
    <div className={`sp-jali-divider ${className}`.trim()} role="separator" aria-hidden="true">
      <span className="sp-jali-divider__line" />
      <FloralRosette size={26} />
      <span className="sp-jali-divider__line" />
    </div>
  );
}

export default JaliDivider;
