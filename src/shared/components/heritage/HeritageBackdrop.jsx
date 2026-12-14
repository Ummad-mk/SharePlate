import { MughalSpandrel } from './MughalSpandrel.jsx';
import { LahoreMonumentWatermark } from './LahoreMonumentWatermark.jsx';

/**
 * Reusable Lahore heritage backdrop layer combining Mughal floral spandrel arches
 * in the upper corners and fine architectural etchings of Badshahi Mosque & Lahore Fort
 * along the bottom horizon.
 */
export function HeritageBackdrop({
  showSpandrels = true,
  showMonuments = true,
  className = '',
}) {
  return (
    <div className={`sp-heritage-backdrop ${className}`.trim()} aria-hidden="true">
      {showSpandrels ? (
        <>
          <MughalSpandrel side="start" />
          <MughalSpandrel side="end" />
        </>
      ) : null}
      {showMonuments ? (
        <>
          <LahoreMonumentWatermark monument="badshahi" side="start" />
          <LahoreMonumentWatermark monument="fort" side="end" />
        </>
      ) : null}
    </div>
  );
}

export default HeritageBackdrop;
