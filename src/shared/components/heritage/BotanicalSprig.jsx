import { useId } from 'react';

/**
 * Soft organic botanical leaf sprig emerging from the upper-left/right corner.
 * Uses translucent gradients for a delicate painterly feel on dark or light canvases.
 */
export function BotanicalSprig({ side = 'start', className = '' }) {
  const uid = useId().replace(/:/g, '');
  const gradMain = `sp-leaf-main-${uid}`;
  const gradSoft = `sp-leaf-soft-${uid}`;
  const gradStem = `sp-leaf-stem-${uid}`;

  return (
    <svg
      className={`sp-botanical-sprig sp-botanical-sprig--${side} ${className}`.trim()}
      viewBox="0 0 260 280"
      fill="none"
      aria-hidden="true"
    >
      <defs>
        <linearGradient id={gradMain} x1="0%" y1="100%" x2="100%" y2="0%">
          <stop offset="0%" stopColor="#F5C9A6" stopOpacity="0.88" />
          <stop offset="65%" stopColor="#FBE3CD" stopOpacity="0.62" />
          <stop offset="100%" stopColor="#FFF7EE" stopOpacity="0.32" />
        </linearGradient>
        <linearGradient id={gradSoft} x1="10%" y1="90%" x2="90%" y2="10%">
          <stop offset="0%" stopColor="#EBB48A" stopOpacity="0.68" />
          <stop offset="100%" stopColor="#FBE6D4" stopOpacity="0.22" />
        </linearGradient>
        <linearGradient id={gradStem} x1="0" y1="245" x2="195" y2="75" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#F5C9A6" stopOpacity="0.75" />
          <stop offset="100%" stopColor="#FFF7EE" stopOpacity="0.3" />
        </linearGradient>
      </defs>

      {/* Main curving botanical stem emerging from the outer edge */}
      <path
        d="M -6 250 C 28 202, 62 154, 114 118 C 142 98, 168 85, 196 74"
        stroke={`url(#${gradStem})`}
        strokeWidth="2.4"
        strokeLinecap="round"
      />

      {/* Partial edge leaf tucked along the left margin */}
      <path
        d="M 14 218 C -10 198, -14 156, 2 126 C 24 146, 36 184, 14 218 Z"
        fill={`url(#${gradSoft})`}
      />

      {/* Tall upper leaf */}
      <path
        d="M 62 156 C 40 120, 44 68, 72 34 C 98 66, 102 118, 62 156 Z"
        fill={`url(#${gradMain})`}
      />
      <path
        d="M 62 154 C 66 116, 70 78, 72 42"
        stroke="#FFF7EE"
        strokeWidth="0.9"
        strokeOpacity="0.35"
        strokeLinecap="round"
      />

      {/* Sweeping top-right terminal leaf */}
      <path
        d="M 114 118 C 122 80, 158 56, 206 58 C 194 98, 156 124, 114 118 Z"
        fill={`url(#${gradMain})`}
      />
      <path
        d="M 118 116 C 146 96, 174 78, 198 64"
        stroke="#FFF7EE"
        strokeWidth="0.9"
        strokeOpacity="0.35"
        strokeLinecap="round"
      />

      {/* Mid-lower spreading leaf */}
      <path
        d="M 74 158 C 108 138, 154 140, 184 166 C 148 186, 104 184, 74 158 Z"
        fill={`url(#${gradMain})`}
      />
      <path
        d="M 78 158 C 114 158, 146 161, 176 166"
        stroke="#FFF7EE"
        strokeWidth="0.85"
        strokeOpacity="0.32"
        strokeLinecap="round"
      />

      {/* Lower-right descending leaf */}
      <path
        d="M 32 206 C 68 198, 106 214, 126 248 C 88 256, 50 240, 32 206 Z"
        fill={`url(#${gradSoft})`}
      />
      <path
        d="M 36 208 C 68 218, 96 230, 120 244"
        stroke="#FFF7EE"
        strokeWidth="0.8"
        strokeOpacity="0.28"
        strokeLinecap="round"
      />

      {/* Delicate upper accent sprout */}
      <path
        d="M 142 98 C 138 72, 150 44, 172 28 C 176 54, 166 80, 142 98 Z"
        fill={`url(#${gradSoft})`}
      />
    </svg>
  );
}

export default BotanicalSprig;
