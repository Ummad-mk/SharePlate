import { MughalSpandrel } from './MughalSpandrel.jsx';

/**
 * Reusable top-corner Mughal floral spandrel arches placed at the top of pages.
 * Automatically blends seamlessly onto the warm sandstone canvas (light mode)
 * and softly inverts on dark mode via CSS mix-blend-mode.
 */
export function PageCornerArches({ className = '', size = 'md' }) {
  return (
    <div
      className={`sp-page-corner-arches sp-page-corner-arches--${size} ${className}`.trim()}
      aria-hidden="true"
    >
      <MughalSpandrel side="start" />
      <MughalSpandrel side="end" />
    </div>
  );
}

export default PageCornerArches;
