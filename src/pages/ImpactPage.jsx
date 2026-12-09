import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Handshake, Leaf, PieChart, Scale, TrendingUp, Utensils } from 'lucide-react';
import PublicLayout from '@/shared/layouts/PublicLayout.jsx';
import { useDonations } from '@/shared/context/DonationsContext.jsx';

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

function MonthlyLineChart() {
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

function CategoryDoughnutChart() {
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
        <text x="100" y="96" textAnchor="middle" fontSize="18" fontWeight="600" style={{ fontVariantNumeric: 'tabular-nums' }} fill="var(--color-text-main)">
          100%
        </text>
        <text x="100" y="114" textAnchor="middle" fontSize="11" fill="var(--color-text-muted)">
          By Weight
        </text>
      </svg>
      <div style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'center', gap: '10px 16px', fontSize: '12px' }}>
        {CATEGORY_DATA.map((item) => (
          <div key={item.label} style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
            <span style={{ width: '10px', height: '10px', borderRadius: '50%', background: item.color, display: 'inline-block' }} />
            <span>{item.label} ({item.pct}%)</span>
          </div>
        ))}
      </div>
    </div>
  );
}

export default function ImpactPage() {
  const { impact } = useDonations();
  const [portionsPerWeek, setPortionsPerWeek] = useState(50);

  const annualMeals = portionsPerWeek * 52;
  const annualCo2 = Math.round(annualMeals * 1.3);

  return (
    <PublicLayout>
      <section className="section-wrapper" style={{ background: 'var(--color-surface)', borderBottom: '1px solid var(--color-border)' }}>
        <div className="container" style={{ textAlign: 'center', maxWidth: '760px', marginInline: 'auto' }}>
          <span className="section-tag">Audited Environmental &amp; Social Impact</span>
          <h1 style={{ fontSize: 'clamp(2rem, 4vw, 3rem)', marginBlock: 'var(--space-xs)' }}>
            Numbers That Feed Families
          </h1>
          <p style={{ fontSize: 'var(--font-size-md)', color: 'var(--color-text-secondary)' }}>
            Every plate shared creates measurable ripple effects. Transparent data updated in real-time across our network.
          </p>
        </div>
      </section>

      <section className="section-wrapper">
        <div className="container">
          <div className="kpi-grid">
            <div className="kpi-card">
              <div className="kpi-icon-wrap kpi-icon-saffron"><Utensils size={22} strokeWidth={1.6} /></div>
              <div>
                <div className="kpi-value">{(impact.mealsSaved || 0).toLocaleString()}</div>
                <div className="kpi-label">Meals Shared &amp; Eaten</div>
              </div>
            </div>

            <div className="kpi-card">
              <div className="kpi-icon-wrap kpi-icon-green"><Scale size={22} strokeWidth={1.6} /></div>
              <div>
                <div className="kpi-value">{(impact.kgDiverted || 0).toLocaleString()} kg</div>
                <div className="kpi-label">Food Diverted from Landfill</div>
              </div>
            </div>

            <div className="kpi-card">
              <div className="kpi-icon-wrap kpi-icon-terracotta"><Leaf size={22} strokeWidth={1.6} /></div>
              <div>
                <div className="kpi-value">{(impact.co2SavedKg || impact.kgDiverted * 2.5).toLocaleString()} kg</div>
                <div className="kpi-label">CO2e Emissions Prevented</div>
              </div>
            </div>

            <div className="kpi-card">
              <div className="kpi-icon-wrap kpi-icon-blue"><Handshake size={22} strokeWidth={1.6} /></div>
              <div>
                <div className="kpi-value">{impact.partnerNGOs || 0} NGOs</div>
                <div className="kpi-label">Active Partner Shelters</div>
              </div>
            </div>
          </div>

          <div className="grid-cols-2" style={{ marginTop: 'var(--space-xl)' }}>
            <div className="card" style={{ padding: 'var(--space-lg)' }}>
              <div className="flex-between" style={{ marginBottom: 'var(--space-md)' }}>
                <h3 style={{ fontSize: 'var(--font-size-md)', display: 'flex', alignItems: 'center', gap: '8px' }}>
                  <TrendingUp size={18} strokeWidth={1.6} style={{ color: 'var(--color-primary)' }} />
                  Monthly Meals Rescued (2026)
                </h3>
                <span className="badge badge-safe tabular-nums">+34% MoM</span>
              </div>
              <MonthlyLineChart />
            </div>

            <div className="card" style={{ padding: 'var(--space-lg)' }}>
              <div className="flex-between" style={{ marginBottom: 'var(--space-md)' }}>
                <h3 style={{ fontSize: 'var(--font-size-md)', display: 'flex', alignItems: 'center', gap: '8px' }}>
                  <PieChart size={18} strokeWidth={1.6} style={{ color: 'var(--color-primary)' }} />
                  Surplus Breakdown by Type
                </h3>
                <span className="badge badge-primary">By Weight</span>
              </div>
              <CategoryDoughnutChart />
            </div>
          </div>

          <div
            className="card"
            style={{
              marginTop: 'var(--space-2xl)',
              padding: 'var(--space-xl)',
              background: 'var(--color-surface)'
            }}
          >
            <div className="section-header" style={{ marginBottom: 'var(--space-md)' }}>
              <span className="section-tag">Calculate Your Potential</span>
              <h2 style={{ fontSize: 'var(--font-size-xl)' }}>Are You A Food Business?</h2>
              <p style={{ fontSize: 'var(--font-size-sm)', color: 'var(--color-text-secondary)' }}>
                See how much landfill waste and greenhouse gas emissions your kitchen could eliminate this year.
              </p>
            </div>

            <div style={{ maxWidth: '540px', marginInline: 'auto', display: 'flex', flexDirection: 'column', gap: 'var(--space-md)' }}>
              <div>
                <label
                  htmlFor="portion-calc-slider"
                  style={{ fontSize: 'var(--font-size-sm)', fontWeight: 600, display: 'flex', justifyContent: 'space-between' }}
                >
                  <span>Estimated unserved portions per week:</span>
                  <span style={{ color: 'var(--color-primary)', fontSize: 'var(--font-size-md)', fontWeight: 700 }}>
                    {portionsPerWeek} meals
                  </span>
                </label>
                <input
                  type="range"
                  id="portion-calc-slider"
                  min="10"
                  max="500"
                  step="10"
                  value={portionsPerWeek}
                  onChange={(e) => setPortionsPerWeek(parseInt(e.target.value, 10))}
                  style={{ width: '100%', marginTop: '8px', accentColor: 'var(--color-primary)' }}
                />
              </div>

              <div
                className="grid-cols-2"
                style={{
                  background: 'var(--color-surface)',
                  border: '1px solid var(--color-border)',
                  borderRadius: 'var(--radius-lg)',
                  padding: 'var(--space-md)',
                  textAlign: 'center'
                }}
              >
                <div>
                  <div className="tabular-nums" style={{ fontSize: 'var(--font-size-xl)', fontWeight: 600, color: 'var(--color-primary)' }}>
                    {annualCo2.toLocaleString()} kg
                  </div>
                  <div style={{ fontSize: 'var(--font-size-xs)', color: 'var(--color-text-muted)' }}>
                    Annual CO2 Saved
                  </div>
                </div>
                <div>
                  <div className="tabular-nums" style={{ fontSize: 'var(--font-size-xl)', fontWeight: 600, color: 'var(--color-saffron-dark)' }}>
                    {annualMeals.toLocaleString()}
                  </div>
                  <div style={{ fontSize: 'var(--font-size-xs)', color: 'var(--color-text-muted)' }}>
                    Hungry Bellies Nourished
                  </div>
                </div>
              </div>

              <div style={{ textAlign: 'center' }}>
                <Link to="/login?role=donor" className="btn btn-primary btn-md">
                  Register Kitchen For Tax &amp; ESG Benefits
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>
    </PublicLayout>
  );
}
