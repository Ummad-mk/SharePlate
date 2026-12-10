import React from 'react';
import { Star } from 'lucide-react';

function getInitials(name) {
  const parts = String(name || '?')
    .trim()
    .split(/\s+/)
    .filter(Boolean);
  if (parts.length === 0) return '?';
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
}

export function Avatar({ src, name = '', size = 'md', className = '' }) {
  return (
    <span className={`sp-avatar sp-avatar--${size} ${className}`.trim()}>
      {src ? <img src={src} alt={name || 'User avatar'} /> : getInitials(name)}
    </span>
  );
}

export function StarRating({
  value = 0,
  max = 5,
  onChange,
  readonly = false,
  size = 18,
  className = '',
}) {
  return (
    <div className={`sp-stars ${className}`.trim()} role="group" aria-label="Rating">
      {Array.from({ length: max }, (_, idx) => {
        const starVal = idx + 1;
        const filled = starVal <= value;
        return (
          <button
            key={starVal}
            type="button"
            className={`sp-star-btn ${filled ? 'sp-star-btn--filled' : ''}`.trim()}
            disabled={readonly}
            onClick={() => !readonly && onChange && onChange(starVal)}
            aria-label={`${starVal} star${starVal > 1 ? 's' : ''}`}
          >
            <Star size={size} fill={filled ? 'currentColor' : 'none'} />
          </button>
        );
      })}
    </div>
  );
}

export default Avatar;
