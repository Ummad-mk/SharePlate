import { Link } from 'react-router-dom';
import { CalendarClock, Package, Star, Utensils } from 'lucide-react';
import PortalLayout from '@/shared/layouts/PortalLayout.jsx';
import BottomTabBar from '@/shared/components/BottomTabBar.jsx';
import FoodCard from '@/shared/components/FoodCard.jsx';
import { useAuth } from '@/shared/context/AuthContext.jsx';
import { useDonations } from '@/shared/context/DonationsContext.jsx';

export default function DonorDashboardPage() {
  const { currentUser } = useAuth();
  const { donations } = useDonations();

  const activeCount = donations.filter((d) => d.status === 'available').length;
  const orgName = currentUser?.organization || 'Nishat Banquets';

  return (
    <PortalLayout portal="donor">
      <div className="container" style={{ paddingTop: 'var(--space-lg)' }}>
        <div className="dashboard-header-flex" style={{ marginBottom: 'var(--space-lg)' }}>
          <div className="dashboard-title-group">
            <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--space-xs)', marginBottom: '4px' }}>
              <span className="role-badge role-badge-donor">Donor Kitchen</span>
              <span style={{ display: 'inline-flex', alignItems: 'center', gap: '6px', fontSize: '12px', color: 'var(--color-success)', fontWeight: 500 }}>
                <span style={{ width: '6px', height: '6px', borderRadius: '50%', background: 'var(--color-success)' }} />
                Verified PFA Certified
              </span>
            </div>
            <h1 style={{ fontSize: 'var(--font-size-2xl)' }}>{orgName}</h1>
            <p style={{ fontSize: 'var(--font-size-sm)', color: 'var(--color-text-secondary)' }}>
              Your surplus food feeds 150+ shelter residents across Lahore every week.
            </p>
          </div>
          <div>
            <Link to="/donor/post-food" className="btn btn-primary btn-lg">
              + Post Food Surplus
            </Link>
          </div>
        </div>

        <div className="kpi-grid">
          <div className="kpi-card">
            <div className="kpi-icon-wrap kpi-icon-saffron"><Utensils size={22} strokeWidth={1.6} /></div>
            <div>
              <div className="kpi-value">850</div>
              <div className="kpi-label">Meals Shared to Date</div>
            </div>
          </div>

          <div className="kpi-card">
            <div className="kpi-icon-wrap kpi-icon-green"><Package size={22} strokeWidth={1.6} /></div>
            <div>
              <div className="kpi-value">{activeCount} Active</div>
              <div className="kpi-label">Current Live Listings</div>
            </div>
          </div>

          <div className="kpi-card">
            <div className="kpi-icon-wrap kpi-icon-terracotta"><Star size={22} strokeWidth={1.6} /></div>
            <div>
              <div className="kpi-value">4.95 / 5.0</div>
              <div className="kpi-label">Food Quality &amp; Hygiene Rating</div>
            </div>
          </div>

          <div className="kpi-card">
            <div className="kpi-icon-wrap kpi-icon-blue"><CalendarClock size={22} strokeWidth={1.6} /></div>
            <div>
              <div className="kpi-value">Wedding Mode</div>
              <div className="kpi-label">
                <Link to="/donor/post-food?mode=wedding" style={{ color: 'var(--color-primary)', fontWeight: 500 }}>
                  Pre-schedule event &rarr;
                </Link>
              </div>
            </div>
          </div>
        </div>

        <div style={{ marginTop: 'var(--space-xl)' }}>
          <div className="flex-between" style={{ marginBottom: 'var(--space-md)', flexWrap: 'wrap', gap: 'var(--space-xs)' }}>
            <h2 style={{ fontSize: 'var(--font-size-xl)' }}>Recent &amp; Active Surplus Listings</h2>
            <Link to="/donor/track" className="btn btn-outline btn-sm">View All Dispatches &rarr;</Link>
          </div>

          <div className="grid-cols-2" style={{ gap: 'var(--space-md)' }}>
            {donations.slice(0, 4).map((item) => (
              <FoodCard key={item.id} donation={item} showTrackBtn trackUrl="/donor/track" />
            ))}
          </div>
        </div>
      </div>

      <BottomTabBar portal="donor" />
    </PortalLayout>
  );
}
