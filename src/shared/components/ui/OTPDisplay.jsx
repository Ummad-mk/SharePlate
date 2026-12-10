import React from 'react';

export function OTPDisplay({
  code,
  label = 'Pickup verification code',
  secondsRemaining,
  totalSeconds = 1800,
  className = '',
}) {
  const hasTimer = typeof secondsRemaining === 'number' && totalSeconds > 0;
  const pct = hasTimer
    ? Math.max(0, Math.min(1, secondsRemaining / totalSeconds))
    : 1;
  const radius = 17;
  const circumference = 2 * Math.PI * radius;
  const strokeDashoffset = circumference * (1 - pct);
  const minsLeft = hasTimer ? Math.max(0, Math.ceil(secondsRemaining / 60)) : null;

  return (
    <div className={`sp-otp ${className}`.trim()}>
      <div>
        <div className="sp-otp-label">{label}</div>
        <div className="sp-otp-code">{code}</div>
      </div>
      {hasTimer ? (
        <div className="sp-otp-ring" aria-label={`${minsLeft} minutes remaining`}>
          <svg width="44" height="44" viewBox="0 0 44 44">
            <circle
              cx="22"
              cy="22"
              r={radius}
              fill="none"
              stroke="var(--green-200)"
              strokeWidth="3"
            />
            <circle
              cx="22"
              cy="22"
              r={radius}
              fill="none"
              stroke="var(--green-600)"
              strokeWidth="3"
              strokeLinecap="round"
              strokeDasharray={circumference}
              strokeDashoffset={strokeDashoffset}
              transform="rotate(-90 22 22)"
            />
          </svg>
          <span
            className="sp-otp-ring-text"
            style={{ position: 'absolute' }}
          >
            {minsLeft}m
          </span>
        </div>
      ) : null}
    </div>
  );
}

export default OTPDisplay;
