import React from 'react';

export function PageHeader({
  eyebrow,
  title,
  subtitle,
  actions,
  className = '',
}) {
  return (
    <header className={`sp-page-header ${className}`.trim()}>
      <div>
        {eyebrow ? <div className="sp-page-eyebrow">{eyebrow}</div> : null}
        <h1 className="sp-page-title">{title}</h1>
        {subtitle ? <p className="sp-page-subtitle">{subtitle}</p> : null}
      </div>
      {actions ? <div className="sp-page-actions">{actions}</div> : null}
    </header>
  );
}

export function SectionHeader({
  eyebrow,
  title,
  subtitle,
  align = 'left',
  className = '',
}) {
  return (
    <div
      className={`sp-section-header ${
        align === 'center' ? 'sp-section-header--center' : ''
      } ${className}`.trim()}
    >
      {eyebrow ? <div className="sp-page-eyebrow">{eyebrow}</div> : null}
      <h2 className="sp-section-title">{title}</h2>
      {subtitle ? <p className="sp-section-subtitle">{subtitle}</p> : null}
    </div>
  );
}

export default PageHeader;
