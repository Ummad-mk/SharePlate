# Architecture & Design Decisions

1. **Feature-Based Frontend (`src/features/` + `src/shared/` + `src/app/`):** Pages are grouped by domain (`donor`, `receiver`, `volunteer`, `admin`, `public`, `auth`, `donations`, `messages`, `notifications`) with `React.lazy` route splitting to keep initial bundle size < 250 kB.
2. **Offline-Resilient Contexts:** `AuthContext` and `DonationsContext` connect to the Express + Socket.io backend when `VITE_API_URL` / JWT is present, and seamlessly fall back to `localStorage` seeded data so the UI remains testable standalone.
3. **Single-Document Atomic Claiming:** Because donation `items[]` are embedded inside `Donation`, `claimService.js` performs a single atomic `Donation.updateOne` with `$all` `$elemMatch` and `arrayFilters`, avoiding multi-document transactions on MongoDB M0 while guaranteeing zero overselling.
4. **Location Privacy (~300 m Grid):** `toPublicLocation()` snaps coordinates to a `0.003` degree grid (~330 m in Lahore). Exact `address` and `location` are stripped from public endpoints and unlocked only for the donor, admin, or an active claimant.
5. **Vitest for Both Client & Server:** Unified on Vitest (`jsdom` for client, `mongodb-memory-server` + `supertest` for server) for fast ESM execution without Babel transpilation overhead.
