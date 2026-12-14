import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { CheckCircle2, Clock, MapPin, Package, Utensils } from 'lucide-react';
import { useLanguage } from '@/shared/context/LanguageContext.jsx';
import { formatCountdown } from '@/shared/utils/format.js';
import { HeritageButton } from './HeritageButton.jsx';
import { MehrabImageFrame } from './MehrabImageFrame.jsx';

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

/**
 * Reusable Mehrab-arched surplus food card matching SharePlate's Lahore heritage aesthetic.
 */
export function HeritageDonationCard({
  item,
  claimTo = '/login',
  onClaim,
  className = '',
}) {
  const { lang } = useLanguage();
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

  return (
    <article className={`sp-hd-card ${className}`.trim()}>
      {/* Reusable Mehrab-arched image frame */}
      <MehrabImageFrame
        src={item.photo}
        alt={item.title}
        width={300}
        height={212}
        className="sp-hd-arch-wrap"
      >
        <span className={`sp-hd-status-pill${isUrgent ? ' is-urgent' : ''}`}>
          <span className="sp-hd-status-dot" aria-hidden="true" />
          {isUrgent ? 'Urgent' : 'Fresh & safe'}
        </span>
      </MehrabImageFrame>

      {/* Card body */}
      <div className="sp-hd-body">
        <div className="sp-hd-cat-pill">{categoryLabel}</div>

        <div className="sp-hd-area-pill">
          <span className="sp-hd-area-dot" aria-hidden="true" />
          <span>{area}</span>
          {lang === 'ur' && urduArea ? (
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
          <HeritageButton
            variant="primary"
            size="sm"
            icon={<Utensils size={13} strokeWidth={1.9} />}
            className="sp-hd-claim-btn"
            onClick={() => onClaim(item)}
          >
            Claim
          </HeritageButton>
        ) : (
          <HeritageButton
            to={claimTo}
            variant="primary"
            size="sm"
            icon={<Utensils size={13} strokeWidth={1.9} />}
            className="sp-hd-claim-btn"
          >
            Claim
          </HeritageButton>
        )}
      </div>
    </article>
  );
}

export default HeritageDonationCard;
