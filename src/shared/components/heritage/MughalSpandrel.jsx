/**
 * Reusable Mughal triangular floral spandrel arch corner ornament.
 * Uses multiply blending on light vellum canvas for seamless integration.
 */
export function MughalSpandrel({
  side = 'start',
  className = '',
  src = '/assets/heritage/spandrel-arch.png',
}) {
  return (
    <img
      src={src}
      alt=""
      aria-hidden="true"
      className={`sp-mughal-spandrel sp-mughal-spandrel--${side} ${className}`.trim()}
      width="220"
      height="220"
      loading="lazy"
      decoding="async"
    />
  );
}

export default MughalSpandrel;
