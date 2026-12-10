import React from 'react';
import { Clock } from 'lucide-react';

const STATUS_ALIASES = {
  active: 'available',
  open: 'available',
  in_progress: 'in_transit',
  picked_up: 'in_transit',
  completed: 'delivered',
  done: 'delivered',
};

const STATUS_LABELS = {
  available: 'Available',
  urgent: 'Urgent',
  claimed: 'Claimed',
  in_transit: 'In transit',
  delivered: 'Delivered',
  expired: 'Expired',
};

export function normalizeStatus(status) {
  const key = String(status || 'available').toLowerCase().replace(/[\s-]+/g, '_');
  return STATUS_ALIASES[key] || (STATUS_LABELS[key] ? key : 'available');
}

export function StatusPill({ status, label, showDot = true, className = '' }) {
  const normalized = normalizeStatus(status);
  const display = label || STATUS_LABELS[normalized] || 'Available';

  return (
    <span className={`sp-pill sp-pill--${normalized} ${className}`.trim()}>
      {showDot ? <span className="sp-pill-dot" aria-hidden="true" /> : null}
      {display}
    </span>
  );
}

const ROLE_LABELS = {
  donor: 'Donor',
  receiver: 'Receiver',
  volunteer: 'Volunteer',
  admin: 'Admin',
};

export function RoleBadge({ role, className = '' }) {
  const key = String(role || 'donor').toLowerCase();
  const label = ROLE_LABELS[key] || key;
  return (
    <span className={`sp-pill sp-pill--${key} ${className}`.trim()}>
      {label}
    </span>
  );
}

export function CountdownChip({ text, urgent = false, className = '' }) {
  return (
    <span
      className={`sp-countdown ${urgent ? 'sp-countdown--urgent' : ''} ${className}`.trim()}
    >
      <Clock size={12} aria-hidden="true" />
      <span>{text}</span>
    </span>
  );
}

export default StatusPill;
