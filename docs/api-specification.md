# API Specification

All routes live under `src/app/api/` in Next.js 16.5 App Router.

| Route | Auth | Purpose |
|---|---|---|
| `GET /api/health` | Public | Process liveness & version check (`1.0.0`) |
| `GET /api/ready` | Public | Neon PostgreSQL connectivity check (`SELECT 1`) |
| `GET/POST /api/auth/[...all]` | Public / Session | Better Auth handler (Email/Password, optional Google/GitHub, Resend reset) |
| `POST /api/demo-token` | Public (10/hr/IP, Upstash Redis or in-memory fallback) | Dispatches agent & returns LiveKit browser JWT (`expiresInSec: 180`) |
| `GET/POST /api/webhooks/leads` | Verify token / `x-api-key` / `google_key` / Meta HMAC | Unified webhook alias accepting Meta Lead Ads, Google Ads Lead Form (`user_column_data`), and website forms |
| `GET/POST /api/webhooks/meta` | Verify token / `x-api-key` / `google_key` / Meta HMAC (`timingSafeEqual`) | Saves lead to DB first, checks dedupe/opt-out/7-day TRAI limit, dials immediately inside `09:00–20:45 IST` (~30s target) or queues `ScheduledCall` for next `09:00 IST` |
| `POST /api/call` | Better Auth session | Manually dials a lead via LiveKit SIP (checks opt-out, IST window & 7-day TRAI limit) |
| `GET/POST /api/calls/queue` | Better Auth session | Lists scheduled/retry call queue (`GET`), enqueues a retry/after-hours call (`POST`), or cancels a pending job (`DELETE ?id=...`) |
| `POST /api/calls/queue/process` | Better Auth session or `Bearer CRON_SECRET` | Processes due `ScheduledCall` jobs inside `09:00–20:45 IST` with capped exponential backoff |
| `GET/POST /api/leads` | Better Auth session | `GET`: full-table KPI aggregates, `bestLead`, and latest 200 filtered leads with latest call. `POST`: creates manual lead with normalization & auto-scoring |
| `PATCH/DELETE /api/leads/[id]` | Better Auth session | Updates lead fields/status (auto-recomputes `score` & `heat`) or deletes a lead |
| `GET/PUT /api/company` | Better Auth session | Reads/updates `CompanyProfile` (`waToken` is write-only and encrypted via AES-256-GCM when `ENCRYPTION_KEY` is set) |
| `POST /api/company/rotate-key` | Better Auth session | Rotates `CompanyProfile.webhookApiKey` (`orb_<40 hex chars>`) |
| `GET /api/billing` | Better Auth session | Returns local usage totals (`callsTracked`, `minutes`, `estimatedCostInr`) & latest 50 call usage logs (no payment gateway) |
