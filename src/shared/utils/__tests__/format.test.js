import { describe, expect, it } from 'vitest';
import { formatCountdown, getStatusBadge } from '@/shared/utils/format.js';

describe('formatCountdown', () => {
  it('returns Available when no timestamp is given', () => {
    expect(formatCountdown(null)).toEqual({
      text: 'Available',
      isExpired: false,
      isUrgent: false
    });
  });

  it('marks past timestamps as expired and urgent', () => {
    const past = new Date(Date.now() - 60_000).toISOString();
    const res = formatCountdown(past);
    expect(res.text).toBe('Expired');
    expect(res.isExpired).toBe(true);
    expect(res.isUrgent).toBe(true);
  });

  it('marks <1h remaining as urgent with minutes/seconds format', () => {
    const soon = new Date(Date.now() + 25 * 60_000).toISOString();
    const res = formatCountdown(soon);
    expect(res.isExpired).toBe(false);
    expect(res.isUrgent).toBe(true);
    expect(res.text).toMatch(/^Safe for \d+m \d+s$/);
  });

  it('marks >1h remaining as non-urgent with hours/minutes format', () => {
    const later = new Date(Date.now() + 3 * 3600_000 + 10 * 60_000).toISOString();
    const res = formatCountdown(later);
    expect(res.isExpired).toBe(false);
    expect(res.isUrgent).toBe(false);
    expect(res.text).toMatch(/^Safe for \d+h \d+m$/);
  });
});

describe('getStatusBadge', () => {
  it('maps known statuses and defaults unknown to Available Now', () => {
    expect(getStatusBadge('claimed').badgeLabel).toBe('Claimed (Preparing)');
    expect(getStatusBadge('delivered').badgeLabel).toBe('Delivered & Saved');
    expect(getStatusBadge('available').badgeLabel).toBe('Available Now');
  });
});
