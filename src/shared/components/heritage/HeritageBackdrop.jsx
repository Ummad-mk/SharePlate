import { MughalSpandrel } from './MughalSpandrel.jsx';
import { BotanicalSprig } from './BotanicalSprig.jsx';
import { FloralArches } from './FloralArches.jsx';
import { LahoreMonumentWatermark } from './LahoreMonumentWatermark.jsx';

/**
 * Reusable Lahore heritage backdrop layer combining Mughal floral spandrel arches
 * (or soft botanical leaf sprigs / etched floral corner arches) in the upper corners
 * and fine architectural etchings of Badshahi Mosque & Lahore Fort along the bottom horizon.
 */
export function HeritageBackdrop({
  showSpandrels = true,
  showBotanical = false,
  showFloralArches = false,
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
      {showBotanical ? (
        <>
          <BotanicalSprig side="start" />
          <BotanicalSprig side="end" />
        </>
      ) : null}
      {showFloralArches ? (
        <>
          <FloralArches side="start" />
          <FloralArches side="end" />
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
