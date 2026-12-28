import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Building2, Clock, MapPin, Package, Star, Trash2 } from 'lucide-react';
import { formatCountdown, getStatusBadge } from '@/shared/utils/format.js';

export default function FoodCard({
  donation,
  showClaimBtn = false,
  showTrackBtn = false,
  trackUrl = '/donor/track',
  onClaim,
  onDelete,
  extraClass = ''
}) {
  const [countdown, setCountdown] = useState(() => formatCountdown(donation.safeUntil));

  useEffect(() => {
    setCountdown(formatCountdown(donation.safeUntil));
    const timer = setInterval(() => {
      setCountdown(formatCountdown(donation.safeUntil));
    }, 1000);
    return () => clearInterval(timer);
  }, [donation.safeUntil]);

  const { badgeClass, badgeLabel } = getStatusBadge(donation.status);
  const isAvailable = donation.status === 'available' || donation.status === 'partially_claimed';

  return (
    <article
      className={`card ${extraClass}`}
      data-id={donation.id}
      data-category={donation.category}
    >
      <div className="card-img-wrap">
        <span className={`badge ${badgeClass} badge-overlay`}>{badgeLabel}</span>
        {donation.isWeddingSurplus && (
          <span
            className="badge badge-saffron"
            style={{ position: 'absolute', top: '8px', right: '8px', zIndex: 2 }}
          >
            Wedding Surplus
          </span>
        )}
        <img src={donation.photo} alt={donation.title} loading="lazy" />
      </div>

      <div className="card-body">
        <h3 className="card-title">{donation.title}</h3>
        <div className="card-meta">
          <span style={{ display: 'inline-flex', alignItems: 'center', gap: '4px' }}>
            <Package size={14} strokeWidth={1.6} />
            {donation.quantity}
          </span>
          <span style={{ display: 'inline-flex', alignItems: 'center', gap: '4px' }}>
            <MapPin size={14} strokeWidth={1.6} />
            {donation.distance || 'Near you'}
          </span>
          <span style={{ display: 'inline-flex', alignItems: 'center', gap: '4px' }}>
            <Building2 size={14} strokeWidth={1.6} />
            {donation.donor ? donation.donor.name : 'Donor'}
          </span>
        </div>
        <div style={{ marginTop: 'auto', paddingTop: 'var(--space-xs)' }}>
          <div
            className={`countdown-chip tabular-nums${countdown.isExpired ? ' badge-urgent' : ''}${
              !countdown.isExpired && countdown.isUrgent ? ' expiring-soon' : ''
            }`}
          >
            <Clock size={12} strokeWidth={1.75} />
            <span>{countdown.text}</span>
          </div>
        </div>
      </div>

      <div className="card-footer">
        <span
          className="tabular-nums"
          style={{
            display: 'inline-flex',
            alignItems: 'center',
            gap: '4px',
            fontSize: 'var(--font-size-xs)',
            color: 'var(--color-text-secondary)',
            fontWeight: 500
          }}
        >
          {donation.donor ? (
            <>
              <Star size={13} strokeWidth={1.75} style={{ color: 'var(--color-saffron-dark)' }} />
              {donation.donor.rating}
            </>
          ) : (
            'Verified'
          )}
        </span>
        <div className="flex-center" style={{ gap: 'var(--space-xs)' }}>
          {onDelete && donation.status !== 'cancelled' && donation.status !== 'completed' ? (
            <button
              type="button"
              className="btn btn-outline btn-sm"
              aria-label={`Delete ${donation.title}`}
              title="Delete listing"
              onClick={() => onDelete(donation)}
              style={{ color: 'var(--color-danger, #B91C1C)', borderColor: 'rgba(185, 28, 28, 0.35)' }}
            >
              <Trash2 size={14} strokeWidth={1.7} />
            </button>
          ) : null}
          <Link to={`/donations/${donation._id || donation.id}`} className="btn btn-outline btn-sm">
            Details
          </Link>
          {showClaimBtn && isAvailable && (
            <button
              type="button"
              className="btn btn-primary btn-sm claim-btn"
              onClick={() => onClaim && onClaim(donation)}
            >
              Claim Food
            </button>
          )}
          {showTrackBtn && (
            <Link to={`${trackUrl}?id=${donation.id}`} className="btn btn-outline btn-sm">
              Track Status
            </Link>
          )}
        </div>
      </div>
    </article>
  );
}
