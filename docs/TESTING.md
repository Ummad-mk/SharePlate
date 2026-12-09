# Testing Guide

## Frontend Tests (`npm test`)
- `src/shared/utils/__tests__/format.test.js` — Countdown formatting, expiry, and urgency thresholds.
- `src/shared/hooks/__tests__/useCountdown.test.jsx` — Timer tick updates.
- `src/shared/components/__tests__/ProtectedRoute.test.jsx` — Unauthenticated redirect & role guard.
- `src/features/donations/__tests__/ClaimBoxModal.test.jsx` — Remaining quantity clamping, `minPortion`, and `allowPartial: false` lock.

## Backend Tests (`npm test --prefix server`)
- `server/tests/authAndPrivacy.test.js` — Signup/login, password hash omission, `403` role enforcement, Zod `400` validation, and public address privacy.
- `server/tests/claimConcurrencyAndCron.test.js` — 20 concurrent claims against 100 meals (exactly 10 succeed, 10 return `409`), 5-attempt OTP `429` lockout, and `runMaintenanceTick` claim timeout quantity restoration.
