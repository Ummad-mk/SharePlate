import { Link } from 'react-router-dom';
import { CalendarClock, Package, Star, Utensils } from 'lucide-react';
import PortalLayout from '@/shared/layouts/PortalLayout.jsx';
import FoodCard from '@/shared/components/FoodCard.jsx';
import { useAuth } from '@/shared/context/AuthContext.jsx';
import { useDonations } from '@/shared/context/DonationsContext.jsx';
import { EmptyState, PageHeader, RoleBadge, Stat, StatGrid, StatusPill } from '@/shared/components/ui';

export default function DonorDashboardPage() {
  const { currentUser } = useAuth();
  const { donations } = useDonations();

  const orgName = currentUser?.organization || 'Nishat Banquets';
  const ownDonations = donations.filter(
    (d) =>
      !currentUser?.id ||
      d.donor?.id === currentUser.id ||
      d.donor?.name === orgName ||
      d.donorId === currentUser.id
  );
  const displayDonations = ownDonations.length > 0 ? ownDonations : donations;
  const showingSample = ownDonations.length === 0 && donations.length > 0;
  const activeCount = displayDonations.filter((d) => d.status === 'available').length;

  return (
    <PortalLayout portal="donor">
      <div className="container sp-page-pad">
        <PageHeader
          eyebrow={
            <span className="sp-inline-gap">
              <RoleBadge role="donor" />
              <StatusPill status="available" label="Verified PFA certified" />
            </span>
          }
          title={orgName}
          subtitle="Your surplus food feeds shelter residents across Lahore every week."
          actions={
            <Link to="/donor/post-food" className="btn btn-primary btn-lg">
              + Post food surplus
            </Link>
          }
        />

        <StatGrid>
          <Stat
            icon={<Utensils size={20} strokeWidth={1.6} />}
            tone="haldi"
            value="850"
            label="Meals shared to date"
            demo
          />
          <Stat
            icon={<Package size={20} strokeWidth={1.6} />}
            tone="green"
            value={`${activeCount} active`}
            label="Current live listings"
            demo={showingSample}
          />
          <Stat
            icon={<Star size={20} strokeWidth={1.6} />}
            tone="brick"
            value="4.95 / 5.0"
            label="Food quality and hygiene rating"
            demo
          />
          <Stat
            icon={<CalendarClock size={20} strokeWidth={1.6} />}
            tone="indigo"
            value="Wedding mode"
            label={
              <Link to="/donor/post-food?mode=wedding">
                Pre-schedule event &rarr;
              </Link>
            }
          />
        </StatGrid>

        <section className="sp-mt-xl">
          <div className="flex-between sp-mb-md" style={{ flexWrap: 'wrap', gap: 'var(--space-xs)' }}>
            <h2 className="sp-section-title" style={{ fontSize: 'var(--size-xl)' }}>
              Recent and active surplus listings
            </h2>
            <Link to="/donor/track" className="btn btn-outline btn-sm">
              View all dispatches &rarr;
            </Link>
          </div>

          {displayDonations.length === 0 ? (
            <EmptyState
              icon={<Package size={24} />}
              title="No surplus listings yet"
              description="Post your first meal batch in under 30 seconds to notify nearby verified shelters."
              action={
                <Link to="/donor/post-food" className="btn btn-primary btn-md">
                  Post surplus food
                </Link>
              }
            />
          ) : (
            <div className="grid-cols-2" style={{ gap: 'var(--space-md)' }}>
              {displayDonations.slice(0, 4).map((item) => (
                <FoodCard key={item.id} donation={item} showTrackBtn trackUrl="/donor/track" />
              ))}
            </div>
          )}
        </section>
      </div>
    </PortalLayout>
  );
}
