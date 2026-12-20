# API Specification

All routes live under `src/app/api/` in Next.js 16.5 App Router.

| Route | Auth | Purpose |
|---|---|---|
| `GET /api/health` | Public | Process liveness & version check |
| `GET /api/ready` | Public | Neon PostgreSQL connectivity check (`SELECT 1`) |
| `GET/POST /api/auth/[...all]` | Public / Session | Better Auth handler (Google, GitHub, Email/Password, Resend reset) |
| `POST /api/demo-token` | Public (10/hr/IP) | Dispatches agent & returns 3-minute LiveKit browser token |
| `GET/POST /api/webhooks/meta` | Verify token / `x-api-key` / Meta HMAC | Ingests Meta Lead Ads, deduplicates `externalLeadId`, dials if inside IST hours |
| `POST /api/webhooks/dodo` | Webhook (verify signature before live) | Syncs Dodo `customer_id` onto `CompanyProfile` |
| `POST /api/call` | Better Auth session | Manually dials a lead via LiveKit SIP (checks IST window & 7-day TRAI limit) |
| `GET /api/leads` | Better Auth session | Returns analytics KPIs, `bestLead`, and filtered leads with latest call |
| `GET/PUT /api/company` | Better Auth session | Reads/updates `CompanyProfile` building & pricing facts |
| `GET /api/billing` | Better Auth session | Returns per-minute usage totals & `UsageRecord` ledger |
| `POST /api/billing/checkout` | Better Auth session | Creates Dodo Payments usage-based checkout session |
