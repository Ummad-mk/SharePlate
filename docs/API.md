# SharePlate REST API (`/api`)

All protected endpoints accept `Authorization: Bearer <token>` or the `sp_token` httpOnly cookie. Errors follow `{ message, code }`.

## Auth & Users
- `POST /api/auth/signup` — Register `donor` or `volunteer` (optional `orgName`, `baseLocation`, `radiusKm`).
- `POST /api/auth/login` — Authenticate and receive JWT cookie + token.
- `POST /api/auth/logout` — Clear auth cookie.
- `GET /api/auth/me` — Current authenticated user profile.
- `PATCH /api/users/me` — Update profile, base location, radius, quiet hours, and preferences.

## Donations & Uploads
- `GET /api/donations` — Public feed (`lat`, `lng`, `radiusKm`, `foodType`, `urgentOnly`, `q`). Returns `areaName` & `publicLocation` only.
- `GET /api/donations/:id` — Public summary; full `address` & `location` returned only to donor, admin, or active claimant.
- `POST /api/donations` — (`donor`) Create multi-item donation (1–10 items with safety checklist).
- `PATCH /api/donations/:id` — (`donor`) Edit before any claims exist.
- `POST /api/donations/:id/cancel` — (`donor`) Cancel donation and notify active claimants.
- `GET /api/donations/mine` — (`donor`) Own donations and incoming claims.
- `POST /api/upload` — (`auth`) Multipart image upload (max 5 MB) to Cloudinary or dev data-URL fallback.

## Claims, Chat & Ratings
- `POST /api/donations/:id/claims` — (`volunteer`) Atomic multi-item claim (`lines: [{ itemId, qty }]`).
- `GET /api/claims/mine` — (`volunteer`) Own claims.
- `POST /api/claims/:id/collect` — (`claimant`) Mark collected.
- `POST /api/claims/:id/confirm` — (`donor`) Verify 4-digit OTP (locks for 10 min after 5 failed attempts).
- `POST /api/claims/:id/cancel` — (`claimant`) Cancel and restore item quantities.
- `POST /api/claims/:id/report` — (`donor | claimant`) Mark claim `disputed` and create an admin `Report`.
- `GET /api/claims/:id/messages`, `POST /api/claims/:id/messages` — Participant-only claim chat (read-only after pickup).
- `POST /api/claims/:id/ratings` — Submit 1–5 star rating after `picked_up`.

## Notifications, Stats & Admin
- `GET /api/notifications`, `PATCH /api/notifications/read`
- `GET /api/stats/impact` — Live impact counters computed from confirmed `picked_up` claims.
- `GET /api/admin/users`, `PATCH /api/admin/users/:id/verify`, `DELETE /api/admin/donations/:id`, `GET /api/admin/reports`, `PATCH /api/admin/reports/:id`, `GET /api/admin/stats`
