import React from 'react';
import { MiniArchCorner } from './MiniArch.jsx';

export function HashiyaCard({ className = '', children, ...rest }) {
  return (
    <div className={`sp-hashiya-card ${className}`.trim()} {...rest}>
      <MiniArchCorner className="sp-hashiya-corner" corner="tl" />
      <MiniArchCorner className="sp-hashiya-corner" corner="tr" />
      <MiniArchCorner className="sp-hashiya-corner" corner="bl" />
      <MiniArchCorner className="sp-hashiya-corner" corner="br" />
      {children}
    </div>
  );
}

export default HashiyaCard;
