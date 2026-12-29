import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Handshake, Leaf, PieChart, Scale, TrendingUp, Utensils } from 'lucide-react';
import PublicLayout from '@/shared/layouts/PublicLayout.jsx';
import { useDonations } from '@/shared/context/DonationsContext.jsx';
import { usePageMeta } from '@/shared/hooks/usePageMeta.js';
import { useScrollReveal } from '@/shared/hooks/useScrollReveal.js';
import { Card, SectionHeader, Stat, StatGrid, StatusPill } from '@/shared/components/ui';
import { JaliDivider } from '@/shared/components/heritage';
import { CategoryDoughnutChart, MonthlyLineChart } from './components/ImpactCharts.jsx';

export default function ImpactPage() {
  usePageMeta({
    title: 'Impact Metrics & CO2 Calculator | SharePlate Lahore',
    description:
      'Live meals rescued, landfill diversion, and annual CO2e emissions saved across Lahore on SharePlate.',
    canonicalPath: '/impact',
    breadcrumbs: [
      { name: 'Home', path: '/' },
      { name: 'Impact', path: '/impact' },
    ],
    jsonLd: {
      '@context': 'https://schema.org',
      '@type': 'Dataset',
      name: 'SharePlate Lahore Food Rescue Impact Metrics',
      description:
        'Real-time anonymized counts of surplus meals rescued, kilograms of food diverted from landfill, estimated CO2e prevented, and active partner NGOs across Lahore.',
      url: 'https://shareplate.online/impact',
      creator: { '@id': 'https://shareplate.online/#organization' },
      spatialCoverage: {
        '@type': 'Place',
        name: 'Lahore, Punjab, Pakistan',
      },
      isAccessibleForFree: true,
    },
  });
  const { impact } = useDonations();
  useScrollReveal();
  const [portionsPerWeek, setPortionsPerWeek] = useState(50);

  const annualMeals = portionsPerWeek * 52;
  const annualCo2 = Math.round(annualMeals * 1.3);

  return (
    <PublicLayout>
      <section className="section-wrapper sp-surface-band sp-brick-band">
        <div className="container sp-narrow-center">
          <h1 className="sp-section-title" style={{ marginBottom: '0.5rem' }}>
            Numbers that feed families
          </h1>
          <p className="sp-muted-sm" style={{ maxWidth: '60ch', marginInline: 'auto' }}>
            Every plate shared creates measurable ripple effects. Transparent data updated in real time across our network.
          </p>
        </div>
      </section>

      <section className="section-wrapper">
        <div className="container">
          <StatGrid>
            <Stat
              icon={<Utensils size={20} strokeWidth={1.6} />}
              tone="haldi"
              value={(impact.mealsSaved || 0).toLocaleString()}
              label="Meals shared and eaten"
            />
            <Stat
              icon={<Scale size={20} strokeWidth={1.6} />}
              tone="green"
              value={`${(impact.kgDiverted || 0).toLocaleString()} kg`}
              label="Food diverted from landfill"
            />
            <Stat
              icon={<Leaf size={20} strokeWidth={1.6} />}
              tone="brick"
              value={`${(impact.co2SavedKg || (impact.kgDiverted || 0) * 2.5).toLocaleString()} kg`}
              label="CO2e emissions prevented"
            />
            <Stat
              icon={<Handshake size={20} strokeWidth={1.6} />}
              tone="indigo"
              value={`${impact.partnerNGOs || 0}`}
              label="Verified NGOs & riders"
            />
          </StatGrid>

          <div className="grid-cols-2 sp-mt-xl" data-reveal="media">
            <Card padding="lg">
              <div className="flex-between sp-mb-md">
                <h3 className="sp-chart-heading">
                  <TrendingUp size={18} strokeWidth={1.6} aria-hidden="true" />
                  <span>{impact.mealsSaved > 0 ? 'Monthly meals rescued (2026)' : 'Projected monthly meals (sample)'}</span>
                </h3>
                <StatusPill
                  status="available"
                  label={impact.mealsSaved > 0 ? '+34% MoM' : 'Sample projection'}
                  showDot={false}
                />
              </div>
              <MonthlyLineChart />
            </Card>

            <Card padding="lg">
              <div className="flex-between sp-mb-md">
                <h3 className="sp-chart-heading">
                  <PieChart size={18} strokeWidth={1.6} aria-hidden="true" />
                  <span>{impact.mealsSaved > 0 ? 'Surplus breakdown by type' : 'Typical surplus mix (sample)'}</span>
                </h3>
                <StatusPill status="delivered" label="By weight" showDot={false} />
              </div>
              <CategoryDoughnutChart />
            </Card>
          </div>

          <JaliDivider />

          <div data-reveal="media" data-delay="1">
            <Card padding="lg">
              <SectionHeader
                eyebrow="Calculate your potential"
              title="Are you a food business?"
              subtitle="See how much landfill waste and greenhouse gas emissions your kitchen could eliminate this year."
              align="center"
            />

            <div className="sp-calc-box">
              <div>
                <label htmlFor="portion-calc-slider" className="sp-calc-label">
                  <span>Estimated unserved portions per week:</span>
                  <span className="sp-calc-val">{portionsPerWeek} meals</span>
                </label>
                <input
                  type="range"
                  id="portion-calc-slider"
                  min="10"
                  max="500"
                  step="10"
                  value={portionsPerWeek}
                  onChange={(e) => setPortionsPerWeek(parseInt(e.target.value, 10))}
                  className="sp-calc-slider"
                />
              </div>

              <div className="grid-cols-2 sp-calc-results">
                <div>
                  <div className="tabular-nums sp-calc-metric sp-calc-metric--green">
                    {annualCo2.toLocaleString()} kg
                  </div>
                  <div className="sp-calc-caption">Annual CO2 saved</div>
                </div>
                <div>
                  <div className="tabular-nums sp-calc-metric sp-calc-metric--haldi">
                    {annualMeals.toLocaleString()}
                  </div>
                  <div className="sp-calc-caption">Meals nourished</div>
                </div>
              </div>

              <div className="text-center">
                <Link to="/login?role=donor" className="btn btn-primary btn-md">
                  Register kitchen for ESG tracking
                </Link>
              </div>
            </div>
            </Card>
          </div>
        </div>
      </section>
    </PublicLayout>
  );
}
