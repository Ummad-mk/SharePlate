const MONTHLY_DATA = [
  { month: 'May', value: 1200 },
  { month: 'Jun', value: 1850 },
  { month: 'Jul', value: 2400 },
  { month: 'Aug', value: 3100 },
  { month: 'Sep', value: 4200 },
  { month: 'Oct', value: 5800 }
];

const CATEGORY_DATA = [
  { label: 'Cooked Banquet Meals', pct: 48, color: '#1F5C4A' },
  { label: 'Bakery & Bread', pct: 22, color: '#F59E0B' },
  { label: 'Fresh Farm Produce', pct: 18, color: '#D95D39' },
  { label: 'Packaged Goods', pct: 12, color: '#0284C7' }
];

export function MonthlyLineChart() {
  const width = 460;
  const height = 220;
  const padX = 44;
  const padY = 24;
  const maxVal = 6000;

  const points = MONTHLY_DATA.map((d, i) => {
    const x = padX + (i / (MONTHLY_DATA.length - 1)) * (width - padX * 2);
    const y = height - padY - (d.value / maxVal) * (height - padY * 2);
    return { ...d, x, y };
  });

  const linePath = points.map((p, i) => `${i === 0 ? 'M' : 'L'} ${p.x} ${p.y}`).join(' ');
  const areaPath = `${linePath} L ${points[points.length - 1].x} ${height - padY} L ${points[0].x} ${height - padY} Z`;

  return (
    <svg viewBox={`0 0 ${width} ${height}`} style={{ width: '100%', height: '260px', overflow: 'visible' }}>
      {[0, 2000, 4000, 6000].map((tick) => {
        const y = height - padY - (tick / maxVal) * (height - padY * 2);
        return (
          <g key={tick}>
            <line x1={padX} y1={y} x2={width - padX} y2={y} stroke="var(--color-border)" strokeDasharray="3 3" />
            <text x={padX - 8} y={y + 4} textAnchor="end" fontSize="11" fill="var(--color-text-muted)">
              {tick}
            </text>
          </g>
        );
      })}
      <path d={areaPath} fill="rgba(31, 92, 74, 0.12)" />
      <path d={linePath} fill="none" stroke="#1F5C4A" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />
      {points.map((p) => (
        <g key={p.month}>
          <circle cx={p.x} cy={p.y} r="5" fill="#F59E0B" stroke="#FFFFFF" strokeWidth="2" />
          <text x={p.x} y={height - 6} textAnchor="middle" fontSize="11" fill="var(--color-text-secondary)">
            {p.month}
          </text>
        </g>
      ))}
    </svg>
  );
}

export function CategoryDoughnutChart() {
  const radius = 70;
  const circumference = 2 * Math.PI * radius;
  let cumulative = 0;

  return (
    <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 'var(--space-md)' }}>
      <svg viewBox="0 0 200 200" style={{ width: '190px', height: '190px' }}>
        <g transform="rotate(-90 100 100)">
          {CATEGORY_DATA.map((item) => {
            const dash = (item.pct / 100) * circumference;
            const offset = -cumulative;
            cumulative += dash;
            return (
              <circle
                key={item.label}
                cx="100"
                cy="100"
                r={radius}
                fill="none"
                stroke={item.color}
                strokeWidth="26"
                strokeDasharray={`${dash} ${circumference - dash}`}
                strokeDashoffset={offset}
              />
            );
          })}
        </g>
        <text
          x="100"
          y="96"
          textAnchor="middle"
          fontSize="18"
          fontWeight="600"
          style={{ fontVariantNumeric: 'tabular-nums' }}
          fill="var(--color-text-main)"
        >
          100%
        </text>
        <text x="100" y="114" textAnchor="middle" fontSize="11" fill="var(--color-text-muted)">
          By Weight
        </text>
      </svg>
      <div style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'center', gap: '10px 16px', fontSize: '12px' }}>
        {CATEGORY_DATA.map((item) => (
          <div key={item.label} style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
            <span
              style={{
                width: '10px',
                height: '10px',
                borderRadius: '50%',
                background: item.color,
                display: 'inline-block'
              }}
            />
            <span>
              {item.label} ({item.pct}%)
            </span>
          </div>
        ))}
      </div>
    </div>
  );
}
