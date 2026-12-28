import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { Clock, MapPin, Plus, Search, Utensils } from 'lucide-react';
import PublicLayout from '@/shared/layouts/PublicLayout.jsx';
import ClaimBoxModal from '@/features/donations/components/ClaimBoxModal.jsx';
import { useAuth } from '@/shared/context/AuthContext.jsx';
import { useDonations } from '@/shared/context/DonationsContext.jsx';
import { useToast } from '@/shared/context/ToastContext.jsx';
import { usePageMeta } from '@/shared/hooks/usePageMeta.js';
import { claimsApi } from '@/shared/api';
import { formatCountdown } from '@/shared/utils/format.js';
import { StatusPill } from '@/shared/components/ui';
import { HeritageButton, JharokhaEmptyState } from '@/shared/components/heritage';

const CATEGORIES = [
  'All',
  'Cooked Meals',
  'Bakery & Bread',
  'Raw Produce',
  'Packaged Snacks',
  'Beverages',
];

export default function PublicFeedPage() {
  usePageMeta({
    title: 'Live Surplus Food Feed — SharePlate Lahore',
    description:
      'Browse all live surplus food listings shared by restaurants, bakeries, wedding halls, and households across Lahore.',
    canonical: 'https://shareplate.online/feed',
  });

  const { currentUser } = useAuth();
  const { donations, loading, refreshData } = useDonations();
  const { toast } = useToast();

  const [query, setQuery] = useState('');
  const [category, setCategory] = useState('All');
  const [sortBy, setSortBy] = useState('expiry');
  const [claimTarget, setClaimTarget] = useState(null);

  const availableDonations = useMemo(
    () => donations.filter((d) => d.status === 'available' || d.status === 'partially_claimed'),
    [donations]
  );

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    const list = availableDonations.filter((item) => {
      const catMatch =
        category === 'All' || (item.category || '').toLowerCase() === category.toLowerCase();
      if (!catMatch) return false;
      if (!q) return true;
      const haystack = [
        item.title,
        item.areaName,
        item.address,
        item.donor?.name,
        item.category,
      ]
        .filter(Boolean)
        .join(' ')
        .toLowerCase();
      return haystack.includes(q);
    });

    const sorted = [...list];
    if (sortBy === 'expiry') {
      sorted.sort(
        (a, b) => new Date(a.safeUntil || 0).getTime() - new Date(b.safeUntil || 0).getTime()
      );
    } else if (sortBy === 'servings') {
      sorted.sort((a, b) => {
        const qa = parseInt(a.quantity, 10) || a.totalMealsEstimate || 0;
        const qb = parseInt(b.quantity, 10) || b.totalMealsEstimate || 0;
        return qb - qa;
      });
    } else {
      sorted.sort(
        (a, b) => new Date(b.createdAt || 0).getTime() - new Date(a.createdAt || 0).getTime()
      );
    }
    return sorted;
  }, [availableDonations, query, category, sortBy]);

  const canClaimDirectly =
    currentUser &&
    (currentUser.role === 'receiver' ||
      currentUser.role === 'admin' ||
      currentUser.backendRole === 'admin');

  const isOtherPortalRole =
    currentUser &&
    !canClaimDirectly &&
    (currentUser.role === 'donor' || currentUser.role === 'volunteer');

  const handleConfirmClaim = async (selectedLines) => {
    if (!claimTarget) return;
    try {
      await claimsApi.create(claimTarget.id, selectedLines);
      await refreshData?.();
      toast('Food claimed! Nearby volunteer riders have been alerted for pickup.', 'success', 4000);
      setClaimTarget(null);
    } catch (err) {
      toast(err?.response?.data?.message || 'Unable to claim this listing.', 'danger', 3500);
    }
  };

  const secondaryAction =
    currentUser?.role === 'receiver'
      ? { to: '/receiver/claims', label: 'My Claims' }
      : currentUser?.role === 'volunteer'
        ? { to: '/volunteer/tasks', label: 'Rescue Tasks' }
        : { to: '/donor/post-food', label: 'Post surplus food', icon: <Plus size={15} strokeWidth={1.9} /> };

  return (
    <PublicLayout>
      {/* Heritage Header Band */}
      <section
        style={{
          background: 'linear-gradient(180deg, #0b3b2e 0%, #104938 100%)',
          color: '#fffdf8',
          paddingBlock: 'clamp(2rem, 4vw, 3rem)',
          borderBottom: '1px solid rgba(223, 180, 96, 0.28)',
        }}
      >
        <div className="container">
          <div
            style={{
              display: 'flex',
              alignItems: 'flex-end',
              justifyContent: 'space-between',
              flexWrap: 'wrap',
              gap: '1.25rem',
            }}
          >
            <div style={{ maxWidth: '640px' }}>
              <div style={{ display: 'inline-flex', alignItems: 'center', gap: '0.5rem', marginBottom: '0.6rem' }}>
                <span className="sp-live-badge">
                  <span className="sp-live-badge-dot" aria-hidden="true" />
                  LIVE
                </span>
                <span style={{ fontSize: '0.8rem', color: 'rgba(255, 253, 248, 0.8)' }}>
                  {filtered.length} {filtered.length === 1 ? 'listing' : 'listings'} available now
                </span>
              </div>
              <h1
                style={{
                  margin: 0,
                  fontSize: 'clamp(1.75rem, 4vw, 2.5rem)',
                  lineHeight: 1.15,
                  color: '#fffdf8',
                }}
              >
                Live surplus food feed
              </h1>
              <p
                style={{
                  margin: '0.55rem 0 0',
                  fontSize: '0.98rem',
                  color: 'rgba(255, 253, 248, 0.82)',
                  lineHeight: 1.5,
                }}
              >
                Fresh surplus meals shared by restaurants, bakeries, wedding halls, and households across Lahore — updated in real time.
              </p>
            </div>

            <HeritageButton
              to={secondaryAction.to}
              variant="primary"
              size="sm"
              icon={secondaryAction.icon}
            >
              {secondaryAction.label}
            </HeritageButton>
          </div>
        </div>
      </section>

      {/* Main Feed Content */}
      <section className="section-wrapper" style={{ paddingTop: 'var(--space-lg)', paddingBottom: 'var(--space-3xl)' }}>
        <div className="container">
          {/* Search, Category & Sort Toolbar */}
          <div className="sp-public-feed-toolbar">
            <div className="sp-public-feed-controls">
              <div style={{ position: 'relative', flex: 1, minWidth: '220px' }}>
                <Search
                  size={16}
                  strokeWidth={1.8}
                  aria-hidden="true"
                  style={{
                    position: 'absolute',
                    left: '12px',
                    top: '50%',
                    transform: 'translateY(-50%)',
                    color: 'var(--color-text-muted)',
                    pointerEvents: 'none',
                  }}
                />
                <input
                  type="search"
                  className="form-control"
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  placeholder="Search food, donor, or neighborhood…"
                  style={{ paddingLeft: '36px' }}
                  aria-label="Search available food"
                />
              </div>

              <select
                className="form-control"
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value)}
                aria-label="Sort surplus listings"
                style={{ width: 'auto', minWidth: '170px' }}
              >
                <option value="expiry">Sort: Soonest expiry</option>
                <option value="newest">Sort: Newest first</option>
                <option value="servings">Sort: Most servings</option>
              </select>
            </div>

            <div
              style={{
                display: 'flex',
                gap: '0.45rem',
                overflowX: 'auto',
                scrollbarWidth: 'none',
                paddingBottom: '2px',
              }}
              role="tablist"
              aria-label="Filter by food category"
            >
              {CATEGORIES.map((cat) => (
                <button
                  key={cat}
                  type="button"
                  role="tab"
                  aria-selected={category === cat}
                  onClick={() => setCategory(cat)}
                  className={`btn btn-sm ${category === cat ? 'btn-primary' : 'btn-outline'}`}
                  style={{ flex: '0 0 auto', whiteSpace: 'nowrap' }}
                >
                  {cat}
                </button>
              ))}
            </div>
          </div>

          {/* Grid */}
          {loading && availableDonations.length === 0 ? (
            <div className="sp-public-feed-grid">
              {Array.from({ length: 6 }).map((_, i) => (
                <div key={i} className="sp-surplus-skeleton" aria-hidden="true" />
              ))}
            </div>
          ) : filtered.length === 0 ? (
            <JharokhaEmptyState
              icon={<Utensils size={26} strokeWidth={1.6} />}
              title={
                query || category !== 'All'
                  ? 'No matching surplus food found'
                  : 'No surplus food posted right now'
              }
              description={
                query || category !== 'All'
                  ? 'Try clearing your search or switching back to All categories.'
                  : 'Fresh listings from Lahore kitchens, bakeries, and event halls appear here live as soon as they are shared.'
              }
              action={
                query || category !== 'All' ? (
                  <button
                    type="button"
                    className="btn btn-outline btn-sm"
                    onClick={() => {
                      setQuery('');
                      setCategory('All');
                    }}
                  >
                    Clear filters
                  </button>
                ) : (
                  <Link to="/donor/post-food" className="btn btn-primary btn-sm">
                    Post surplus food
                  </Link>
                )
              }
            />
          ) : (
            <div className="sp-public-feed-grid">
              {filtered.map((item) => {
                const cd = formatCountdown(item.safeUntil);
                const claimHref = `/login?redirect=${encodeURIComponent('/feed')}`;
                return (
                  <article key={item.id} className="sp-donor-listing-card">
                    <div className="sp-donor-listing-media">
                      <img src={item.photo} alt={item.title} loading="lazy" decoding="async" />
                      <div className="sp-donor-listing-badges">
                        <StatusPill
                          status={item.status || 'available'}
                          label={item.status === 'partially_claimed' ? 'Partially Claimed' : 'Fresh & safe'}
                        />
                        <span className="sp-donor-qty-pill">{item.quantity}</span>
                      </div>
                    </div>
                    <div className="sp-donor-listing-body">
                      <span className="sp-donor-listing-cat">{item.category || 'Surplus Food'}</span>
                      <h2 className="sp-donor-listing-title">{item.title}</h2>
                      <div className="sp-donor-listing-meta">
                        <span className="sp-donor-listing-meta-item">
                          <MapPin size={13} strokeWidth={1.7} aria-hidden="true" />
                          <span>{item.areaName || item.address || 'Lahore'}</span>
                        </span>
                        <span className={`sp-donor-safe-pill${cd.isUrgent ? ' is-urgent' : ''}`}>
                          <Clock size={12} strokeWidth={1.75} aria-hidden="true" />
                          <span>{cd.text}</span>
                        </span>
                      </div>
                      <div style={{ fontSize: '0.78rem', color: 'var(--color-text-muted)', marginTop: '2px' }}>
                        Donor:{' '}
                        <strong style={{ color: 'var(--color-text-main)' }}>
                          {item.donor?.name || 'Partner Kitchen'}
                        </strong>
                      </div>
                    </div>
                    <div className="sp-donor-listing-actions">
                      <Link to={`/donations/${item.id}`} className="btn btn-outline btn-sm">
                        Details
                      </Link>
                      {canClaimDirectly ? (
                        <button
                          type="button"
                          className="btn btn-primary btn-sm"
                          style={{ flex: 1 }}
                          onClick={() => setClaimTarget(item)}
                        >
                          Claim
                        </button>
                      ) : isOtherPortalRole ? (
                        <Link
                          to={`/donations/${item.id}`}
                          className="btn btn-primary btn-sm"
                          style={{ flex: 1 }}
                        >
                          View listing
                        </Link>
                      ) : (
                        <Link
                          to={claimHref}
                          className="btn btn-primary btn-sm"
                          style={{ flex: 1 }}
                        >
                          Sign in to Claim
                        </Link>
                      )}
                    </div>
                  </article>
                );
              })}
            </div>
          )}
        </div>
      </section>

      {claimTarget && (
        <ClaimBoxModal
          donation={claimTarget}
          items={
            Array.isArray(claimTarget.items) && claimTarget.items.length > 0
              ? claimTarget.items
              : [
                  {
                    _id: claimTarget.id,
                    name: claimTarget.title,
                    unit: 'meals',
                    remainingQty: parseInt(claimTarget.quantity, 10) || 10,
                    totalQty: parseInt(claimTarget.quantity, 10) || 10,
                  },
                ]
          }
          onClose={() => setClaimTarget(null)}
          onConfirm={handleConfirmClaim}
        />
      )}
    </PublicLayout>
  );
}
