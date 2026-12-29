# WinterLens AI Pro

> **Understand the Weather. Outsmart the Winter.**

An Indian winter weather intelligence, fog monitoring, and transit advisory web application built for **Winter Hacks 2026**.

---

## 1. Problem Statement

Dense winter radiation fog across the Indo-Gangetic Plains and northern India routinely drops horizontal visibility below 100 meters during December–January. Commuters, highway drivers, rail passengers, and air travelers face scattered advisories across separate portals with limited hyper-local visibility context, bilingual accessibility, or actionable winter safety guidance.

## 2. Proposed Solution

WinterLens AI Pro brings live weather lookup, regional fog risk scoring, transit impact estimates, and bilingual (English / Hindi) AI-assisted safety guidance into a single responsive dashboard—defaulting to **Kota, Rajasthan** while letting users search any city or village via free Open-Meteo APIs.

## 3. Main Features

- **All Places Weather Search (Dashboard Top):** Free city/village autocomplete and live weather lookup powered by Open-Meteo Geocoding & Forecast APIs (no API key required). Shows temperature, feels-like, fog visibility, humidity, wind, precipitation, winter safety tips, a 16-hour temperature/visibility trend, and local flight/rail impact estimates while keeping Kota as the default dashboard station.
- **Airport & Northern Railway Fog Advisory:** Live visibility monitoring for **DEL** (New Delhi), **CCU** (Kolkata), **BLR** (Bengaluru), and **BOM** (Mumbai) alongside 10 major Northern Railway trains. Includes an instant **All / Flights / Trains** quick-filter toggle with live counts, clickable summary metric cards, train search, status filtering, and English/Hindi labels.
- **Dashboard Telemetry & Export:** Hero weather banner, visibility/humidity/wind/UV metrics, PM2.5/PM10/AQI breakdown, radar loop preview, printable PDF report modal, and formula-safe CSV export.
- **Interactive Maps & Route Planner:** **Leaflet / OpenStreetMap** radar map and waypoint fog risk route planner (no map API key required).
- **IMD Reports, Fog Intelligence & Winter Travel Windows:** Regional monitoring cards, measured vs. estimated sensor attribution views, and travel window scoring.
- **Gemini AI Winter Expert:** Backend-proxied chat assistant (`POST /api/gemini/chat`) supporting English and Hindi responses using `@google/genai` (requires `GEMINI_API_KEY` on the server).
- **Community Fog Reports & Emergency Guide:** In-memory crowd-reporting endpoint (`GET`/`POST /api/reports`, upvote support) plus fog driving, black ice, hypothermia guidance, and Indian helpline numbers (`112`, `1033`, `1962`, `102`/`108`).

## 4. Technology Stack

| Layer | Technologies |
|---|---|
| Frontend | React 19, TypeScript, Vite 8, Tailwind CSS v4, Recharts, Lucide React |
| Mapping | Leaflet / React-Leaflet (OpenStreetMap & Esri imagery) |
| Backend | Express.js 4 (`server.ts`) with Vite dev middleware (`tsx server.ts`) |
| AI SDK | `@google/genai` (`gemini-helium` via Interactions API) proxied via Express |
| Weather Data | Open-Meteo Forecast, Geocoding, and Air Quality APIs (no key required) |
| Database / Auth Config | Drizzle ORM + `pg` (`src/db/`), Firebase Web & Admin SDK config (`firebase-applet-config.json`, `src/lib/firebase-admin.ts`, `src/middleware/auth.ts`) |
| AWS Scaffolding | AWS SAM template (`template.yaml`) + Node.js Lambda handler (`lambda-handler.ts`) |
| Testing | Node.js built-in test runner (`node:test`) executed via `tsx --test` |

## 5. System Architecture

```text
Browser (React 19 + Vite SPA)
 ├── Direct public calls (no key required)
 │    ├── Open-Meteo Geocoding API (city/village autocomplete)
 │    ├── Open-Meteo Forecast API (All Places search & IMD Reports tab)
 │    └── Open-Meteo Air Quality API (weatherService lookup)
 └── Same-origin Express API (server.ts, port 3000)
      ├── GET  /api/health
      ├── GET  /api/weather?lat=<lat>&lon=<lon>        → Open-Meteo Forecast proxy
      ├── GET  /api/transit/advisory?refresh=true      → Cached (3m) batched Open-Meteo fetch + fog protocol model
      ├── GET  /api/alerts                             → Active alert summary (static sample)
      ├── GET  /api/reports                            → In-memory community reports list
      ├── POST /api/reports                            → Validated report creation (in-memory)
      ├── POST /api/reports/:id/upvote                 → Upvote counter increment (in-memory)
      ├── GET  /api/route/weather & /api/route/risk    → Static corridor stubs
      ├── GET  /api/db/health                          → PostgreSQL health check (SELECT NOW())
      ├── POST /api/assistant                          → Gemini Weather Assistant (configurable GEMINI_MODEL, rate-limited)
      └── POST /api/gemini/chat                        → Backward-compatible alias for /api/assistant

Standalone Cloudflare Worker (added, ready to deploy via Wrangler)
 └── worker/index.ts + wrangler.toml → POST /api/assistant & GET /api/health (uses env.GEMINI_API_KEY secret)

Optional AWS SAM Scaffolding (not deployed in this workspace)
 └── template.yaml → API Gateway (Prod) → lambda-handler.ts (/api/weather, /api/alerts)
```

## 6. API Integrations

| Integration | Auth Required | Status | Notes |
|---|---|---|---|
| **Open-Meteo Forecast API** | None | Live | Powers `/api/weather`, `/api/transit/advisory`, All Places Search, and `weatherService.ts`. |
| **Open-Meteo Geocoding API** | None | Live | Powers city/village search and autocomplete suggestions. |
| **Google Gemini API (`@google/genai`)** | `GEMINI_API_KEY` (server) | Proxied | Requires server secret. Returns HTTP `503` cleanly when key is not configured. |
| **PostgreSQL / Cloud SQL (Drizzle)** | `SQL_*` env vars (optional) | Configured | Schema and `/api/db/health` route exist; returns HTTP `503` when DB env vars/network are unavailable. |
| **Firebase Auth / Admin** | `firebase-applet-config.json` | Middleware scaffolded | `requireAuth` middleware exists in `src/middleware/auth.ts`; not currently enforced on public demo routes. |

## 7. AWS Integration & Actual Implementation Status

> **Honest Status:** AWS SAM scaffolding is **included in the repository** for serverless API deployment, but **has NOT been deployed or tested against a live AWS account** in this workspace.

- **AWS Tooling Used:** **AWS SAM** (`AWS::Serverless::Api`, `AWS::Serverless::Function`, runtime `nodejs20.x`) and an **AWS Lambda** proxy handler.
- **Files:**
  - `template.yaml` — Defines `WinterLensApi` (API Gateway `Prod` stage) and `WeatherFunction` mapped to `GET /api/weather` and `GET /api/alerts`.
  - `lambda-handler.ts` — Handles `/api/weather` (Open-Meteo live proxy with coordinate validation), `/api/alerts` (static sample), and default health response.
- **How to run locally (requires AWS SAM CLI + Docker):**
  ```bash
  # Build the TypeScript handler to JS before running SAM local (sam build or esbuild)
  sam local start-api
  ```
- **How to demonstrate:**
  - Run `curl "http://127.0.0.1:3000/api/weather?lat=25.1785&lon=75.8288"` against the SAM local endpoint after building the handler.
  - Note: `/api/transit/advisory`, `/api/gemini/chat`, and `/api/reports` currently run on the Express server (`server.ts`), not inside `lambda-handler.ts`.

## 8. Installation Instructions

```bash
# 1. Clone the repository
git clone <your-repo-url>
cd <your-repo-folder>

# 2. Install dependencies (npm or bun)
npm install

# 3. Copy environment template
cp .env.example .env
# Edit .env and add GEMINI_API_KEY (optional for AI Assistant)

# 4. Run development server (Express + Vite middleware on port 3000)
npm run dev

# 5. Type-check & build for production
npm run lint
npm run build
```

## 9. Environment Variables

Copy `.env.example` to `.env` (`.env` is ignored by Git and must never be committed):

| Variable | Required | Scope | Purpose |
|---|---|---|---|
| `GEMINI_API_KEY` | For AI Assistant | Server / Worker secret | Authenticates `POST /api/assistant` and `POST /api/gemini/chat`. |
| `GEMINI_MODEL` | Optional | Server / Worker var | Configurable Gemini model ID (defaults to `gemini-helium`). |
| `VITE_ASSISTANT_API_URL` | Optional | Client | Set to `https://<worker>.workers.dev/api/assistant` when using the Cloudflare Worker; leave blank for same-origin `/api/assistant`. |
| `APP_URL` | Optional | Server | Public deployment base URL. |
| `PORT` | Optional | Server | HTTP port for `server.ts` (defaults to `3000`). |
| `SQL_HOST`, `SQL_USER`, `SQL_PASSWORD`, `SQL_DB_NAME` | Optional | Server | PostgreSQL / Cloud SQL connection for `/api/db/health`. |
| `SQL_ADMIN_USER`, `SQL_ADMIN_PASSWORD` | Optional | CLI only | Used by `drizzle-kit` migrations (`src/db/drizzle.config.ts`). |

### Cloudflare Worker Deployment (`POST /api/assistant`)

No pre-existing Cloudflare Worker was present in this repository, so a standalone Worker (`worker/index.ts`) and `wrangler.toml` have been added:

```bash
# 1. Authenticate Wrangler
npx wrangler login

# 2. Store GEMINI_API_KEY as an encrypted secret (never in wrangler.toml or git)
npx wrangler secret put GEMINI_API_KEY

# 3. Deploy the Worker
npx wrangler deploy
```

Then configure your frontend environment before building (`npm run build`):

```bash
VITE_ASSISTANT_API_URL="https://<your-worker-subdomain>.workers.dev/api/assistant"
```

And restrict `ALLOWED_ORIGIN` in `wrangler.toml` to your deployed frontend origin (for example `https://your-app.pages.dev`).

> Note on `firebase-applet-config.json`: Contains Firebase's public web client configuration (`projectId`, `appId`, `authDomain`, and scoped browser `apiKey`). For public repositories, restrict the browser key by HTTP referrer in Google Cloud Console.

## 10. Testing Instructions

Unit tests use Node's built-in test runner (`node:test`) run through `tsx`:

```bash
# Run pure logic unit tests
npx tsx --test src/utils/transitAdvisory.test.ts src/utils/placeWeather.test.ts

# Type-check without emitting files
npm run lint

# Production bundle build
npm run build
```

Latest verified test files:
- `src/utils/transitAdvisory.test.ts` — 6 tests covering visibility capping during fog weather codes, airport CAT delay evaluation (`DEL`, `BOM`), rail corridor worst-hub detection, summary metrics, filtering, and formatting.
- `src/utils/placeWeather.test.ts` — 5 tests covering WMO weather labels, fog risk classification, winter safety tips, transit impact levels, hourly slicing, and Open-Meteo response mapping.

## 11. Known Limitations

- **Delay estimates vs. live feeds:** Airport and Northern Railway visibility/weather data come live from Open-Meteo, while flight/train delay minutes and speed caps are operational estimates derived from DGCA CAT-III and Northern Railway Fog-PASS protocols—not live AAI, airline, or NTES feeds.
- **In-memory community reports:** `POST /api/reports` stores reports in server memory (`server.ts`) and resets on server restart.
- **Simulated / static widgets:** The dashboard radar animation (`WeatherRadarMap.tsx`), baseline location presets (`src/data/weatherData.ts`), `/api/alerts`, `/api/route/weather`, and `/api/route/risk` use sample/baseline data rather than live Doppler radar or IMD CAP feeds.
- **Database optional:** `/api/db/health` reports `503` when `SQL_*` database credentials are not configured.
- **AWS Lambda bundling:** `template.yaml` points directly to `lambda-handler.ts`; deploying to AWS Lambda requires compiling TypeScript to JavaScript (e.g., via `esbuild` or SAM's esbuild metadata) first.
- **Dependency advisory:** `bun audit` flags 1 moderate advisory on transitive `esbuild` versions pulled by dev tooling (`drizzle-kit` / `vite` / `tsx`, dev-server cross-origin advisory `GHSA-67mh-4wv8-2f99`).

## 12. Screenshots

Add your captured Winter Hacks 2026 screenshots to a `docs/screenshots/` folder before final submission:

- `docs/screenshots/dashboard-search.png` — All Places Weather Search + Kota default dashboard
- `docs/screenshots/transit-advisory.png` — Airport & Northern Railway Fog Advisory (`All` / `Flights` / `Trains` toggle)
- `docs/screenshots/maps-route-planner.png` — Interactive map & route planner
- `docs/screenshots/mobile-dashboard.png` — Mobile responsive layout (`390×844`)

*(Placeholder paths only—no images are bundled in this folder yet.)*

## 13. Remaining Submission Checklist

- [ ] Capture and commit screenshots in `docs/screenshots/`
- [ ] Record a short demo video showing city search, Flights/Trains toggle, and AI Assistant
- [ ] Add a `LICENSE` file (e.g., MIT) and confirm repository license
- [ ] Restrict the Firebase browser API key by HTTP referrer in Google Cloud Console before making the repo public
- [ ] Optional: Run `sam build && sam local start-api` locally (or deploy to AWS) if submitting under an AWS track

## 14. Credits & Licences

- **Weather Data:** [Open-Meteo](https://open-meteo.com/) (Forecast, Geocoding, and Air Quality APIs)
- **Map Tiles:** OpenStreetMap contributors, CartoDB Dark Matter, and Esri World Imagery
- **UI & Charts:** React, Tailwind CSS, Lucide Icons, Recharts, Leaflet
- **AI Assistance:** Google Gemini via `@google/genai`
- **Project License:** Add your chosen license (e.g., MIT License) in a root `LICENSE` file before publication.
