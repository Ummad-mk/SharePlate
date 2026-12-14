import React from 'react';
import { HeritageEyebrow } from '../heritage/HeritageEyebrow.jsx';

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
        {eyebrow ? (
        <HeritageEyebrow className={align === 'center' ? '' : 'sp-eb-wrap--start'}>
          {eyebrow}
        </HeritageEyebrow>
      ) : null}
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
      {eyebrow ? (
        <HeritageEyebrow className={align === 'center' ? '' : 'sp-eb-wrap--start'}>
          {eyebrow}
        </HeritageEyebrow>
      ) : null}
      <h2 className="sp-section-title">{title}</h2>
      {subtitle ? <p className="sp-section-subtitle">{subtitle}</p> : null}
    </div>
  );
}

export default PageHeader;
