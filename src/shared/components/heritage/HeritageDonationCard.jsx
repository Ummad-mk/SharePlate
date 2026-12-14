import { useEffect, useId, useState } from 'react';
import { Link } from 'react-router-dom';
import { CheckCircle2, Clock, MapPin, Package, Utensils } from 'lucide-react';
import { formatCountdown } from '@/shared/utils/format.js';

const URDU_AREAS = {
  'Model Town': 'ماڈل ٹاؤن',
  'Gulberg III': 'گلبرگ',
  Gulberg: 'گلبرگ',
  'Walled City': 'اندرون لاہور',
  'DHA Phase 5': 'ڈی ایچ اے',
  DHA: 'ڈی ایچ اے',
  'Johar Town': 'جوہر ٹاؤن',
  'Bahria Town': 'بحریہ ٹاؤن',
  Lahore: 'لاہور',
};

function getCategoryLabel(item) {
  if (item.isWeddingSurplus) return 'WEDDING FEAST';
  const raw = String(item.category || '').toLowerCase();
  if (raw.includes('bak')) return 'BAKERY SURPLUS';
  if (raw.includes('banq') || raw.includes('cater') || raw.includes('cook')) return 'BANQUET SURPLUS';
  if (raw.includes('cafe') || raw.includes('sweet') || raw.includes('bread')) return 'CAFE SURPLUS';
  if (raw.includes('groc') || raw.includes('produce')) return 'GROCERY SURPLUS';
  return 'SURPLUS MEAL';
}

function ArchCornerSpandrel({ side }) {
  return (
    <svg
      className={`sp-hd-spandrel sp-hd-spandrel--${side}`}
      viewBox="0 0 60 60"
      fill="none"
      aria-hidden="true"
    >
      <path
        d="M4 4 H52 C32 6 18 16 8 44 V4 Z"
        fill="#E8D8C0"
        fillOpacity="0.28"
      />
      <path
        d="M7 7 C20 7 29 14 23 24 C17 20 12 24 9 34"
        stroke="#B88E68"
        strokeWidth="1"
        strokeLinecap="round"
        strokeOpacity="0.65"
      />
      <circle cx="14" cy="14" r="3" fill="#C4562C" fillOpacity="0.55" />
      <circle cx="24" cy="10" r="1.5" fill="#C28A2E" fillOpacity="0.65" />
      <circle cx="10" cy="24" r="1.5" fill="#C28A2E" fillOpacity="0.65" />
    </svg>
  );
}

/**
 * Reusable Mehrab-arched surplus food card matching SharePlate's Lahore heritage aesthetic.
 */
export function HeritageDonationCard({
  item,
  claimTo = '/login',
  onClaim,
  className = '',
}) {
  const rawId = useId().replace(/:/g, '');
  const clipId = `sp-hd-arch-${rawId}`;
  const [countdown, setCountdown] = useState(() => formatCountdown(item.safeUntil));

  useEffect(() => {
    setCountdown(formatCountdown(item.safeUntil));
    const timer = setInterval(() => {
      setCountdown(formatCountdown(item.safeUntil));
    }, 1000);
    return () => clearInterval(timer);
  }, [item.safeUntil]);

  const isUrgent = countdown.isExpired || countdown.isUrgent;
  const area = item.areaName || 'Lahore';
  const urduArea = URDU_AREAS[area] || '';
  const donorName = item.donor?.name || 'Verified Partner';
  const categoryLabel = getCategoryLabel(item);
  const archPath =
    'M 6 196 L 6 52 Q 6 38 22 36 Q 82 28 150 4 Q 218 28 278 36 Q 294 38 294 52 L 294 196 Q 294 206 284 206 L 16 206 Q 6 206 6 196 Z';

  return (
    <article className={`sp-hd-card ${className}`.trim()}>
      {/* Mehrab-arched image frame */}
      <div className="sp-hd-arch-wrap">
        <ArchCornerSpandrel side="start" />
        <ArchCornerSpandrel side="end" />

        <svg
          className="sp-hd-arch-svg"
          viewBox="0 0 300 212"
          preserveAspectRatio="xMidYMid slice"
          role="img"
          aria-label={item.title}
        >
          <defs>
            <clipPath id={clipId}>
              <path d={archPath} />
            </clipPath>
          </defs>
          <image
            href={item.photo}
            width="300"
            height="212"
            preserveAspectRatio="xMidYMid slice"
            clipPath={`url(#${clipId})`}
          />
          <path
            d={archPath}
            fill="none"
            stroke="#CBB496"
            strokeWidth="1.4"
          />
        </svg>

        <span className={`sp-hd-status-pill${isUrgent ? ' is-urgent' : ''}`}>
          <span className="sp-hd-status-dot" aria-hidden="true" />
          {isUrgent ? 'Urgent' : 'Fresh & safe'}
        </span>
      </div>

      {/* Card body */}
      <div className="sp-hd-body">
        <div className="sp-hd-cat-pill">{categoryLabel}</div>

        <div className="sp-hd-area-pill">
          <span className="sp-hd-area-dot" aria-hidden="true" />
          <span>{area}</span>
          {urduArea ? (
            <>
              <span className="sp-hd-area-sep" aria-hidden="true">&bull;</span>
              <span className="sp-hd-area-ur" lang="ur">{urduArea}</span>
            </>
          ) : null}
        </div>

        <h4 className="sp-hd-title">{item.title}</h4>

        <div className="sp-hd-meta">
          <span className="sp-hd-meta-item">
            <Package size={13} strokeWidth={1.7} aria-hidden="true" />
            <span>{item.quantity}</span>
          </span>
          <span className="sp-hd-meta-sep" aria-hidden="true">&bull;</span>
          <span className="sp-hd-meta-item">
            <MapPin size={13} strokeWidth={1.7} aria-hidden="true" />
            <span>{item.distance || 'Near you'}</span>
          </span>
        </div>

        <div className={`sp-hd-safe-pill tabular-nums${isUrgent ? ' is-urgent' : ''}`}>
          <Clock size={13} strokeWidth={1.8} aria-hidden="true" />
          <span>{countdown.text}</span>
        </div>
      </div>

      {/* Footer */}
      <div className="sp-hd-footer">
        <div className="sp-hd-donor">
          <span className="sp-hd-donor-label">Donor:</span>
          <span className="sp-hd-donor-name" title={donorName}>
            <span className="sp-hd-donor-text">{donorName}</span>
            <CheckCircle2
              size={13}
              strokeWidth={2}
              className="sp-hd-verified-icon"
              aria-label="Verified donor"
            />
          </span>
        </div>

        {onClaim ? (
          <button
            type="button"
            className="btn btn-primary btn-sm sp-hd-claim-btn"
            onClick={() => onClaim(item)}
          >
            <Utensils size={13} strokeWidth={1.9} aria-hidden="true" />
            <span>Claim</span>
          </button>
        ) : (
          <Link to={claimTo} className="btn btn-primary btn-sm sp-hd-claim-btn">
            <Utensils size={13} strokeWidth={1.9} aria-hidden="true" />
            <span>Claim</span>
          </Link>
        )}
      </div>
    </article>
  );
}

export default HeritageDonationCard;
