const MONTHLY_DATA = [
  { month: 'May', value: 1200 },
  { month: 'Jun', value: 1850 },
  { month: 'Jul', value: 2400 },
  { month: 'Aug', value: 3100 },
  { month: 'Sep', value: 4200 },
  { month: 'Oct', value: 5800 },
];

const CATEGORY_DATA = [
  { label: 'Cooked banquet meals', pct: 48, color: 'var(--action-primary-bg)' },
  { label: 'Bakery and bread', pct: 22, color: 'var(--brand-brass)' },
  { label: 'Fresh farm produce', pct: 18, color: 'var(--action-accent-bg)' },
  { label: 'Packaged goods', pct: 12, color: 'var(--brand-firoza)' },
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
    <svg viewBox={`0 0 ${width} ${height}`} className="sp-chart-svg" role="img" aria-label="Monthly meals rescued chart">
      {[0, 2000, 4000, 6000].map((tick) => {
        const y = height - padY - (tick / maxVal) * (height - padY * 2);
        return (
          <g key={tick}>
            <line x1={padX} y1={y} x2={width - padX} y2={y} stroke="var(--border-subtle)" strokeDasharray="3 3" />
            <text x={padX - 8} y={y + 4} textAnchor="end" fontSize="11" fill="var(--text-muted)">
              {tick}
            </text>
          </g>
        );
      })}
      <path d={areaPath} fill="var(--lapis-50)" opacity="0.7" />
      <path d={linePath} fill="none" stroke="var(--action-primary-bg)" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />
      {points.map((p) => (
        <g key={p.month}>
          <circle cx={p.x} cy={p.y} r="5" fill="var(--brand-brass)" stroke="var(--bg-surface)" strokeWidth="2" />
          <text x={p.x} y={height - 6} textAnchor="middle" fontSize="11" fill="var(--text-default)">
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
    <div className="sp-doughnut-wrap">
      <svg viewBox="0 0 200 200" className="sp-doughnut-svg" role="img" aria-label="Surplus breakdown by type">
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
          className="tabular-nums"
          fill="var(--text-strong)"
        >
          100%
        </text>
        <text x="100" y="114" textAnchor="middle" fontSize="11" fill="var(--text-muted)">
          By weight
        </text>
      </svg>
      <div className="sp-doughnut-legend">
        {CATEGORY_DATA.map((item) => (
          <div key={item.label} className="sp-doughnut-legend-item">
            <span className="sp-doughnut-dot" style={{ background: item.color }} aria-hidden="true" />
            <span>
              {item.label} ({item.pct}%)
            </span>
          </div>
        ))}
      </div>
    </div>
  );
}
