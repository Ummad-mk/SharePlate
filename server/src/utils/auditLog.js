/**
 * Structured JSON security audit logger.
 * Never pass passwords, tokens, OTP codes, or raw PII in `meta`.
 */
export function redactEmail(email) {
  const value = String(email || '').trim().toLowerCase();
  const at = value.indexOf('@');
  if (at <= 0) return '***';
  const local = value.slice(0, at);
  const domain = value.slice(at + 1);
  return `${local[0]}***@${domain}`;
}

export function logSecurityEvent(event, req, meta = {}) {
  const entry = {
    level: 'audit',
    event,
    timestamp: new Date().toISOString(),
    actorId: req?.user?._id?.toString?.() || null,
    ip: req?.ip || req?.socket?.remoteAddress || null,
    method: req?.method || null,
    path: req?.originalUrl || req?.path || null,
    ...meta
  };
  if (process.env.NODE_ENV !== 'test') {
    console.info(JSON.stringify(entry));
  }
}
