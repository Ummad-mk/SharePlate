/**
 * Reusable Lahore monument etching watermark (Badshahi Mosque or Lahore Fort / Alamgiri Gate).
 * Blends seamlessly into the warm sandstone canvas with multiply mode.
 */
export function LahoreMonumentWatermark({
  monument = 'badshahi',
  side = 'start',
  className = '',
}) {
  const src =
    monument === 'fort'
      ? '/assets/heritage/lahore-fort.png'
      : '/assets/heritage/badshahi-mosque.png';

  return (
    <img
      src={src}
      alt=""
      aria-hidden="true"
      className={`sp-monument-watermark sp-monument-watermark--${side} sp-monument-watermark--${monument} ${className}`.trim()}
      width="420"
      height="240"
      loading="lazy"
      decoding="async"
    />
  );
}

export default LahoreMonumentWatermark;
