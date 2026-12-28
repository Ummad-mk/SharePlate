import { useEffect, useMemo, useState } from 'react';
import { createPortal } from 'react-dom';
import { Link } from 'react-router-dom';
import { Clock, MapPin, Search, Utensils, X } from 'lucide-react';
import ClaimBoxModal from '@/features/donations/components/ClaimBoxModal.jsx';
import { useAuth } from '@/shared/context/AuthContext.jsx';
import { useDonations } from '@/shared/context/DonationsContext.jsx';
import { useToast } from '@/shared/context/ToastContext.jsx';
import { claimsApi } from '@/shared/api';
import { formatCountdown } from '@/shared/utils/format.js';
import { StatusPill } from '@/shared/components/ui';

const CATEGORIES = [
  'All',
  'Cooked Meals',
  'Bakery & Bread',
  'Raw Produce',
  'Packaged Snacks',
  'Beverages',
];

export default function AvailableFoodMenuModal({ open, onClose, donations = [] }) {
  const { currentUser } = useAuth();
  const { refreshData } = useDonations();
  const { toast } = useToast();

  const [query, setQuery] = useState('');
  const [category, setCategory] = useState('All');
  const [claimTarget, setClaimTarget] = useState(null);

  useEffect(() => {
    if (!open) return undefined;
    const onKeyDown = (e) => {
      if (e.key === 'Escape' && !claimTarget) onClose();
    };
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    window.addEventListener('keydown', onKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [open, onClose, claimTarget]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return donations.filter((item) => {
      const catMatch = category === 'All' || (item.category || '').toLowerCase() === category.toLowerCase();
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
  }, [donations, query, category]);

  if (!open) return null;

  const canClaimDirectly =
    currentUser &&
    (currentUser.role === 'receiver' ||
      currentUser.role === 'volunteer' ||
      currentUser.role === 'admin' ||
      currentUser.backendRole === 'volunteer' ||
      currentUser.backendRole === 'admin');

  const isDonor = currentUser && currentUser.role === 'donor' && currentUser.backendRole !== 'admin';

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

  const modalContent = (
    <div
      className="modal-backdrop open"
      role="dialog"
      aria-modal="true"
      aria-labelledby="all-food-menu-title"
      style={{
        position: 'fixed',
        inset: 0,
        background: 'rgba(15, 23, 42, 0.58)',
        backdropFilter: 'blur(4px)',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        zIndex: 1800,
        padding: 'var(--space-md)',
      }}
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div
        className="sp-food-menu-dialog"
        style={{
          background: 'var(--color-surface, #ffffff)',
          borderRadius: '18px',
          border: '1px solid var(--color-border, #e2d9c8)',
          width: '100%',
          maxWidth: '920px',
          maxHeight: '88vh',
          display: 'flex',
          flexDirection: 'column',
          overflow: 'hidden',
          boxShadow: '0 24px 64px rgba(11, 59, 46, 0.22)',
        }}
      >
        {/* Header */}
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            gap: '0.75rem',
            padding: '1rem 1.25rem',
            borderBottom: '1px solid var(--color-border, #e2d9c8)',
            background: '#fbf9f5',
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.6rem', flexWrap: 'wrap' }}>
            <Utensils size={20} strokeWidth={1.8} style={{ color: 'var(--color-primary, #b84a26)' }} aria-hidden="true" />
            <h2 id="all-food-menu-title" style={{ margin: 0, fontSize: '1.15rem', color: '#0b3b2e' }}>
              All Available Surplus Food
            </h2>
            <span className="badge badge-safe">{filtered.length} live</span>
          </div>
          <button
            type="button"
            className="btn-icon"
            onClick={onClose}
            aria-label="Close available food menu"
            style={{ flexShrink: 0 }}
          >
            <X size={20} />
          </button>
        </div>

        {/* Search & Filter Bar */}
        <div
          style={{
            padding: '0.85rem 1.25rem',
            borderBottom: '1px solid var(--color-border, #e2d9c8)',
            display: 'flex',
            flexDirection: 'column',
            gap: '0.65rem',
            background: '#ffffff',
          }}
        >
          <div style={{ position: 'relative' }}>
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
          <div
            style={{
              display: 'flex',
              gap: '0.4rem',
              overflowX: 'auto',
              scrollbarWidth: 'none',
              paddingBottom: '2px',
            }}
          >
            {CATEGORIES.map((cat) => (
              <button
                key={cat}
                type="button"
                onClick={() => setCategory(cat)}
                className={`btn btn-sm ${category === cat ? 'btn-primary' : 'btn-outline'}`}
                style={{ flex: '0 0 auto', whiteSpace: 'nowrap' }}
              >
                {cat}
              </button>
            ))}
          </div>
        </div>

        {/* Scrollable Listings */}
        <div
          style={{
            padding: '1rem 1.25rem 1.25rem',
            overflowY: 'auto',
            flex: 1,
          }}
        >
          {filtered.length === 0 ? (
            <div style={{ textAlign: 'center', padding: '2.5rem 1rem', color: 'var(--color-text-secondary)' }}>
              <Utensils size={28} strokeWidth={1.5} style={{ margin: '0 auto 0.5rem', opacity: 0.6 }} />
              <strong style={{ display: 'block', marginBottom: '4px', color: 'var(--color-text-main)' }}>
                No matching surplus food right now
              </strong>
              <span style={{ fontSize: '0.875rem' }}>
                {query || category !== 'All'
                  ? 'Try clearing your search or selecting All categories.'
                  : 'New surplus listings appear here live as soon as donors post them.'}
              </span>
            </div>
          ) : (
            <div className="sp-food-menu-grid">
              {filtered.map((item) => {
                const cd = formatCountdown(item.safeUntil);
                const claimHref = `/login?redirect=${encodeURIComponent(`/receiver/feed?highlight=${item.id}`)}`;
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
                      <h3 className="sp-donor-listing-title">{item.title}</h3>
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
                        Donor: <strong style={{ color: 'var(--color-text-main)' }}>{item.donor?.name || 'Partner Kitchen'}</strong>
                      </div>
                    </div>
                    <div className="sp-donor-listing-actions">
                      <Link
                        to={`/donations/${item.id}`}
                        className="btn btn-outline btn-sm"
                        onClick={onClose}
                      >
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
                      ) : isDonor ? (
                        <Link
                          to={`/donations/${item.id}`}
                          className="btn btn-primary btn-sm"
                          style={{ flex: 1 }}
                          onClick={onClose}
                        >
                          View listing
                        </Link>
                      ) : (
                        <Link
                          to={claimHref}
                          className="btn btn-primary btn-sm"
                          style={{ flex: 1 }}
                          onClick={onClose}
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
      </div>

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
    </div>
  );

  return typeof document !== 'undefined' ? createPortal(modalContent, document.body) : modalContent;
}
