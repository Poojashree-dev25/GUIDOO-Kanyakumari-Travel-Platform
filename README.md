# GUIDOO — Kanyakumari Travel-Tech Platform

> **Travel Smarter. Explore Deeper. Stay Safer.**

A full-stack, premium, responsive travel-tech platform built exclusively for **Kanyakumari district, Tamil Nadu, India** in v1 — architected with normalized geographic models (`Country → State → District → Category → Destination`) so additional districts and states can be added without rebuilding the application.

## Key Features
- **Luxury Editorial Design System**: Forest Green (`#0E4D3B`), Warm Ivory (`#F8F3E6`), Terracotta (`#C65A3A`), Muted Gold (`#D4AF37`), Dark Charcoal (`#1F2925`), `Playfair Display` + `DM Sans`, Framer Motion animations with `reduced-motion` support.
- **12-Section Cinematic Homepage**: Hero with live destination search, Why GUIDOO, Curated Kanyakumari Destinations, AI Trip Planner preview, Local Experiences, Local Guides, Smart Budget Planner preview, Travel Safety helplines, How GUIDOO Works, Labelled Sample Testimonials, B2B Partner Portal CTA, and Premium Footer.
- **14 Curated Kanyakumari Destinations**: Unique Wikimedia/Wikipedia-sourced local photography (`client/public/images/credits.json`), interactive Leaflet/OpenStreetMap maps, honest verification badges (no invented opening hours or entry fees), safety tips, nearby hospitals/police, and moderated reviews.
- **Kanyakumari AI Trip Planner**: Day-wise Morning/Afternoon/Evening planner clustered geographically, editable stops, saveable to user accounts, interactive numbered route map, and deterministic rule-based fallback (optional server-side `AI_PROVIDER=gemini` hook; API keys never exposed to frontend).
- **Smart Budget Planner**: Editable category estimates (Transportation, Food, Accommodation, Activities, Other), presets, live Group / Per-Person / Daily totals, and Recharts Pie + Bar visualizations.
- **Local Guides & Experiences**: Honest verification policy (no fabricated guides or ratings), filterable experience concepts, and direct enquiry modals for admin-verified guides.
- **Travel Safety Hub**: Official Kanyakumari district emergency lines (`kanniyakumari.nic.in` / `tn.gov.in`), interactive station/hospital map, field precautions, explicit non-dispatch disclaimer, and consent-based browser-only location sharing link generator.
- **B2B Partner Portal**: Registration for local guides, tourism businesses, homestays, and experience providers with tracking-code status lookup and mandatory admin approval.
- **Traveller & Admin Dashboards**: JWT authentication, saved destinations, saved itineraries, profile settings, and role-protected Admin Console (analytics, destination CRUD, partner approval -> auto-publishes verified guides, review moderation).

## Local Setup

### 1. Start MongoDB (recommended for persistent storage)
If MongoDB is not running locally, the server automatically starts a seeded **in-memory fallback** store and logs a clear warning so preview/testing still works seamlessly.

```bash
# Optional: seed persistent MongoDB once mongod is running
npm run seed
```

### 2. Run Backend & Frontend
```bash
# Terminal 1 (API at http://localhost:5000)
npm run dev:server

# Terminal 2 (Vite app at http://localhost:5173)
npm run dev:client
```

### 3. Production Build & Backend Verification
```bash
npm run build
npm run test:server
```

### Environment Variables (`server/.env`)
See [server/.env.example](server/.env.example).
- Default bootstrap admin credentials for local dev are configured in `server/.env` (`SEED_ADMIN_EMAIL`, `SEED_ADMIN_PASSWORD`). Rotate them before any public deployment.
- Leave `AI_PROVIDER=none` for the zero-budget rule-based trip planner fallback.

## Expanding Beyond Kanyakumari
Add new `State` and `District` records in MongoDB (via `server/src/models/State.js` and `District.js`) and associate new `Destination` documents with them. API routes (`/api/geo/*` and `/api/destinations?district=<slug>`) already filter dynamically by district slug.

## Photography Attribution
Authentic local images downloaded via Wikimedia Commons / Wikipedia APIs are stored locally under `client/public/images/` with attribution metadata in `client/public/images/credits.json`. Verify individual CC-BY-SA attribution terms before commercial redistribution.
