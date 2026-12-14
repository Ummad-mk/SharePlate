import React from 'react';
import { useLanguage } from '@/shared/context/LanguageContext.jsx';

const URDU_AREAS = {
  'gulberg iii': 'گلبرگ',
  gulberg: 'گلبرگ',
  'model town': 'ماڈل ٹاؤن',
  'dha phase 5': 'ڈی ایچ اے',
  dha: 'ڈی ایچ اے',
  'walled city': 'اندرون لاہور',
  'johar town': 'جوہر ٹاؤن',
  'allama iqbal town': 'اقبال ٹاؤن',
  lahore: 'لاہور',
};

export function BilingualStamp({ area = 'Lahore', urdu, className = '' }) {
  const { lang } = useLanguage();
  const key = String(area || 'Lahore').trim().toLowerCase();
  const urText = urdu || URDU_AREAS[key] || 'لاہور';

  return (
    <span className={`sp-bilingual-stamp ${className}`.trim()}>
      <span className="sp-bilingual-stamp__dot" aria-hidden="true" />
      <span>{area}</span>
      {lang === 'ur' ? (
        <>
          <span aria-hidden="true">◆</span>
          <span className="ur-text" lang="ur" style={{ lineHeight: 1.5, fontSize: '0.8rem' }}>
            {urText}
          </span>
        </>
      ) : null}
    </span>
  );
}

export default BilingualStamp;
