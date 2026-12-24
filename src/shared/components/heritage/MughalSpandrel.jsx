/**
 * Reusable Mughal triangular floral spandrel arch corner ornament.
 * Renders a crisp inline SVG matching the delicate champagne-linework + rosette motif.
 */
export function MughalSpandrel({
  side = 'start',
  className = '',
}) {
  return (
    <svg
      viewBox="0 0 220 220"
      fill="none"
      aria-hidden="true"
      className={`sp-mughal-spandrel sp-mughal-spandrel--${side} ${className}`.trim()}
    >
      {/* Outer framing rails */}
      <path
        d="M1 1 H218 V18 C132 22 22 132 18 218 H1 Z"
        stroke="var(--spandrel-line, #CBB28D)"
        strokeWidth="1.25"
        strokeOpacity="0.85"
      />
      <path
        d="M6 6 H208 V14 C126 19 19 126 14 208 H6 Z"
        stroke="var(--spandrel-line, #CBB28D)"
        strokeWidth="0.9"
        strokeOpacity="0.6"
      />

      {/* Inner scalloped corner arch guide */}
      <path
        d="M18 18 C72 18 122 18 168 18 C108 32 32 108 18 168 C18 122 18 72 18 18 Z"
        fill="var(--spandrel-fill, transparent)"
        stroke="var(--spandrel-line, #CBB28D)"
        strokeWidth="0.7"
        strokeOpacity="0.35"
      />

      {/* Top horizontal curling vine & leaves */}
      <path
        d="M70 42 C96 26 124 22 152 24 C136 32 122 36 108 34 C94 32 82 36 70 42 Z"
        stroke="var(--spandrel-line, #CBB28D)"
        strokeWidth="1"
        strokeOpacity="0.72"
      />
      <path
        d="M74 36 C92 18 118 12 142 18"
        stroke="var(--spandrel-line, #CBB28D)"
        strokeWidth="0.9"
        strokeOpacity="0.65"
        strokeLinecap="round"
      />
      <path
        d="M112 20 C118 12 126 11 130 16 C124 20 117 21 112 20 Z"
        fill="var(--spandrel-line, #CBB28D)"
        fillOpacity="0.3"
        stroke="var(--spandrel-line, #CBB28D)"
        strokeWidth="0.75"
        strokeOpacity="0.7"
      />
      <path
        d="M150 22 C160 15 170 15 176 20 C168 25 158 26 150 22 Z"
        stroke="var(--spandrel-line, #CBB28D)"
        strokeWidth="0.85"
        strokeOpacity="0.65"
      />
      <circle cx="136" cy="28" r="2.2" fill="var(--spandrel-accent, #E8B872)" fillOpacity="0.7" />
      <circle cx="164" cy="20" r="1.7" fill="var(--spandrel-rosette, #D14111)" fillOpacity="0.65" />

      {/* Left vertical curling vine & leaves */}
      <path
        d="M42 70 C26 96 22 124 24 152 C32 136 36 122 34 108 C32 94 36 82 42 70 Z"
        stroke="var(--spandrel-line, #CBB28D)"
        strokeWidth="1"
        strokeOpacity="0.72"
      />
      <path
        d="M36 74 C18 92 12 118 18 142"
        stroke="var(--spandrel-line, #CBB28D)"
        strokeWidth="0.9"
        strokeOpacity="0.65"
        strokeLinecap="round"
      />
      <path
        d="M20 112 C12 118 11 126 16 130 C20 124 21 117 20 112 Z"
        fill="var(--spandrel-line, #CBB28D)"
        fillOpacity="0.3"
        stroke="var(--spandrel-line, #CBB28D)"
        strokeWidth="0.75"
        strokeOpacity="0.7"
      />
      <path
        d="M22 150 C15 160 15 170 20 176 C25 168 26 158 22 150 Z"
        stroke="var(--spandrel-line, #CBB28D)"
        strokeWidth="0.85"
        strokeOpacity="0.65"
      />
      <circle cx="28" cy="136" r="2.2" fill="var(--spandrel-accent, #E8B872)" fillOpacity="0.7" />
      <circle cx="20" cy="164" r="1.7" fill="var(--spandrel-rosette, #D14111)" fillOpacity="0.65" />

      {/* Diagonal inner scroll tendrils */}
      <path
        d="M72 68 C88 64 100 54 108 40"
        stroke="var(--spandrel-line, #CBB28D)"
        strokeWidth="0.85"
        strokeOpacity="0.58"
        strokeLinecap="round"
      />
      <path
        d="M68 72 C64 88 54 100 40 108"
        stroke="var(--spandrel-line, #CBB28D)"
        strokeWidth="0.85"
        strokeOpacity="0.58"
        strokeLinecap="round"
      />
      <path
        d="M62 62 C78 68 88 78 90 92 C78 88 68 78 62 62 Z"
        stroke="var(--spandrel-line, #CBB28D)"
        strokeWidth="0.85"
        strokeOpacity="0.55"
      />
      <circle cx="88" cy="54" r="1.8" fill="var(--spandrel-accent, #E8B872)" fillOpacity="0.65" />
      <circle cx="54" cy="88" r="1.8" fill="var(--spandrel-accent, #E8B872)" fillOpacity="0.65" />

      {/* Corner radial leaves around the central rosette */}
      <g transform="translate(46 46)">
        {[0, 45, 90, 135, 180, 225, 270, 315].map((deg) => (
          <path
            key={`halo-${deg}`}
            d="M0 -18 C-4 -23 -2 -29 0 -31 C2 -29 4 -23 0 -18 Z"
            transform={`rotate(${deg})`}
            stroke="var(--spandrel-line, #CBB28D)"
            strokeWidth="0.8"
            strokeOpacity="0.55"
            fill="none"
          />
        ))}

        {/* 8-petal warm terracotta / persimmon rosette */}
        {[0, 45, 90, 135, 180, 225, 270, 315].map((deg) => (
          <path
            key={`petal-${deg}`}
            d="M0 -4 C-5.5 -9 -4.5 -16.5 0 -19 C4.5 -16.5 5.5 -9 0 -4 Z"
            transform={`rotate(${deg})`}
            fill="var(--spandrel-rosette, #D14111)"
            fillOpacity="0.85"
            stroke="var(--spandrel-line, #E8D9C0)"
            strokeWidth="0.55"
            strokeOpacity="0.6"
          />
        ))}

        {/* Delicate inner petals */}
        {[22.5, 67.5, 112.5, 157.5, 202.5, 247.5, 292.5, 337.5].map((deg) => (
          <ellipse
            key={`inner-${deg}`}
            cx="0"
            cy="-9"
            rx="1.9"
            ry="4"
            transform={`rotate(${deg})`}
            fill="var(--spandrel-accent, #E8B872)"
            fillOpacity="0.72"
          />
        ))}

        {/* Center medallion */}
        <circle cx="0" cy="0" r="5" fill="var(--spandrel-accent, #E8B872)" fillOpacity="0.92" />
        <circle cx="0" cy="0" r="2.6" fill="var(--spandrel-rosette, #D14111)" fillOpacity="0.9" />
      </g>
    </svg>
  );
}

export default MughalSpandrel;
