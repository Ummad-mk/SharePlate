/**
 * Mathematical Kashi-kari scalloped floral rosette border ring for circular food medallions.
 * Reusable across hero showcases, featured dishes, or partner spotlights.
 */
export function KashiMedallionRing({
  className = '',
  petalCount = 28,
  size = 440,
}) {
  const cx = size / 2;
  const cy = size / 2;
  const outerR = size * 0.465;
  const innerR = size * 0.422;
  const petalR = size * 0.482;

  const petals = Array.from({ length: petalCount }, (_, i) => {
    const angle = (i * 360) / petalCount;
    const isAccent = i % 2 === 0;
    const fill = isAccent ? '#FFFFFF' : '#F7DCE0';
    const dotFill = isAccent ? '#8E1B2B' : '#142038';
    return { angle, fill, dotFill, isAccent };
  });

  const florets = Array.from({ length: petalCount }, (_, i) => {
    const angle = (i * 360) / petalCount + 180 / petalCount;
    return { angle };
  });

  return (
    <svg
      className={`sp-kashi-ring ${className}`.trim()}
      viewBox={`0 0 ${size} ${size}`}
      fill="none"
      aria-hidden="true"
    >
      {/* Concentric hairline base rings */}
      <circle
        cx={cx}
        cy={cy}
        r={innerR - 4}
        stroke="#FFFFFF"
        strokeWidth="1.4"
        strokeOpacity="0.92"
      />
      <circle
        cx={cx}
        cy={cy}
        r={innerR}
        stroke="#F7DCE0"
        strokeWidth="1.6"
        strokeOpacity="0.9"
      />
      <circle
        cx={cx}
        cy={cy}
        r={outerR}
        stroke="#FFFFFF"
        strokeWidth="1.2"
        strokeOpacity="0.78"
        strokeDasharray="3 4"
      />

      {/* Scalloped Kashi petal crown */}
      {petals.map((p, idx) => (
        <g key={`p-${idx}`} transform={`rotate(${p.angle} ${cx} ${cy})`}>
          <path
            d={`M ${cx - 8} ${cy - innerR - 1} Q ${cx} ${cy - petalR - 6} ${cx + 8} ${cy - innerR - 1} Z`}
            fill={p.fill}
            fillOpacity={p.isAccent ? 0.94 : 0.85}
          />
          <circle
            cx={cx}
            cy={cy - innerR - 10}
            r="2.2"
            fill={p.dotFill}
          />
        </g>
      ))}

      {/* Interstitial rosette diamonds */}
      {florets.map((f, idx) => (
        <g key={`f-${idx}`} transform={`rotate(${f.angle} ${cx} ${cy})`}>
          <circle
            cx={cx}
            cy={cy - outerR - 5}
            r="3.2"
            fill="#F7DCE0"
            fillOpacity="0.95"
          />
          <circle
            cx={cx}
            cy={cy - innerR + 4}
            r="1.4"
            fill="#FFFFFF"
            fillOpacity="0.85"
          />
        </g>
      ))}
    </svg>
  );
}

export default KashiMedallionRing;
