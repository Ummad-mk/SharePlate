import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Handshake, Leaf, PieChart, Scale, TrendingUp, Utensils } from 'lucide-react';
import PublicLayout from '@/shared/layouts/PublicLayout.jsx';
import { useDonations } from '@/shared/context/DonationsContext.jsx';
import { CategoryDoughnutChart, MonthlyLineChart } from './components/ImpactCharts.jsx';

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
