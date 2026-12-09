import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { formatCountdown, getStatusBadge } from '../utils/format.js';

export default function FoodCard({
  donation,
  showClaimBtn = false,
  showTrackBtn = false,
  trackUrl = '/donor/track',
  onClaim,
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
  const isAvailable = donation.status === 'available';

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
            💍 Wedding Surplus
          </span>
        )}
        <img src={donation.photo} alt={donation.title} loading="lazy" />
      </div>

      <div className="card-body">
        <h3 className="card-title">{donation.title}</h3>
        <div className="card-meta">
          <span>📦 {donation.quantity}</span>
          <span>📍 {donation.distance || 'Near you'}</span>
          <span>🏢 {donation.donor ? donation.donor.name : 'Donor'}</span>
        </div>
        <div style={{ marginTop: 'auto', paddingTop: 'var(--space-xs)' }}>
          <div
            className={`countdown-chip${countdown.isExpired ? ' badge-urgent' : ''}${
              !countdown.isExpired && countdown.isUrgent ? ' expiring-soon' : ''
            }`}
          >
            {countdown.text}
          </div>
        </div>
      </div>

      <div className="card-footer">
        <span style={{ fontSize: 'var(--font-size-xs)', color: 'var(--color-text-secondary)', fontWeight: 500 }}>
          {donation.donor ? `⭐ ${donation.donor.rating}` : 'Verified'}
        </span>
        <div className="flex-center" style={{ gap: 'var(--space-xs)' }}>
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
