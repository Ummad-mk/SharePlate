/**
 * Reusable Lahore monument etching watermark (Badshahi Mosque or Lahore Fort / Alamgiri Gate).
 * Rendered as a CSS background layer so search engines never pick the pale etching as a page thumbnail.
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
    <span
      aria-hidden="true"
      className={`sp-monument-watermark sp-monument-watermark--${side} sp-monument-watermark--${monument} ${className}`.trim()}
      style={{
        aspectRatio: '16 / 9',
        backgroundImage: `url("${src}")`,
        backgroundSize: 'contain',
        backgroundRepeat: 'no-repeat',
        backgroundPosition: 'bottom center',
      }}
    />
  );
}

export default LahoreMonumentWatermark;
