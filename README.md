# SharePlate

Good food deserves a plate, not a bin. SharePlate connects restaurants, wedding halls, and households in Lahore with verified NGOs, shelters, and volunteer food rescue riders in real time.

## Architecture

- **Frontend (`src/`):** React 19 + Vite, React Router 7, Leaflet + MarkerCluster, Socket.io client, Axios, `vite-plugin-pwa`.
- **Backend (`server/`):** Node.js + Express, MongoDB + Mongoose (`2dsphere` geospatial indexes), Socket.io, `node-cron`, Zod validation, JWT + bcrypt auth, Multer + Cloudinary uploads, Nodemailer SMTP.

## Quick Start

### 1. Environment
Copy `.env.example` to `.env` (and `server/.env` if running separately):
```bash
cp .env.example .env
```

### 2. Frontend
```bash
npm install
npm run dev       # http://localhost:5173
npm run build     # Production build + PWA service worker
npm test          # Vitest frontend unit & component tests
```

### 3. Backend
```bash
cd server
npm install
npm run seed      # Populate Lahore demo users & multi-item donations
npm run dev       # http://localhost:5000
npm test          # Vitest + Supertest + mongodb-memory-server integration tests
```

## Demo Accounts (Seeded)
- **Admin:** `admin@shareplate.pk` / `Demo@1234`
- **Donor:** `nishat@shareplate.pk` / `Demo@1234`
- **Volunteer / NGO:** `edhi@shareplate.pk` / `Demo@1234`

> **Free Hosting Note:** Render free-tier web services sleep when idle, which pauses `node-cron` jobs and Socket.io connections until the first HTTP wake-up request (`/api/health`).
