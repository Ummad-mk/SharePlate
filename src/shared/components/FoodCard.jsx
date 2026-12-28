import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Building2, Clock, MapPin, Package, Trash2 } from 'lucide-react';
import { MehrabImageFrame } from '@/shared/components/heritage';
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
      className={`card sp-food-card-mehrab ${extraClass}`.trim()}
      data-id={donation.id}
      data-category={donation.category}
    >
      <MehrabImageFrame
        src={donation.photo}
        alt={donation.title}
        width={280}
        height={190}
        className="sp-hd-arch-wrap"
      >
        <span className={`badge ${badgeClass} badge-overlay`}>{badgeLabel}</span>
        {donation.isWeddingSurplus && (
          <span
            className="badge badge-saffron"
            style={{ position: 'absolute', top: '8px', right: '8px', zIndex: 2 }}
          >
            Wedding Surplus
          </span>
        )}
      </MehrabImageFrame>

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
        <div className="flex-center" style={{ gap: 'var(--space-xs)', width: '100%' }}>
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
          <Link to={`/donations/${donation._id || donation.id}`} className="btn btn-outline btn-sm" style={{ flex: 1 }}>
            Details
          </Link>
          {showClaimBtn && isAvailable && (
            <button
              type="button"
              className="btn btn-primary btn-sm claim-btn"
              style={{ flex: 1.2 }}
              onClick={() => onClaim && onClaim(donation)}
            >
              Claim Food
            </button>
          )}
          {showTrackBtn && (
            <Link to={`${trackUrl}?id=${donation.id}`} className="btn btn-outline btn-sm" style={{ flex: 1 }}>
              Track Status
            </Link>
          )}
        </div>
      </div>
    </article>
  );
}
