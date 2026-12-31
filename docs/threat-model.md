# Threat Model

1. **Dashboard & Owner APIs:** Protected by Better Auth session checks (`getServerSession()` in `dashboard/layout.tsx` and API route handlers). Production enforces `BETTER_AUTH_SECRET >= 32` chars outside build phase. Dashboard pages set `robots: { index: false, follow: false }`.
2. **Meta & Google Ads Lead Webhooks:** Authenticated via per-company `x-api-key`, Google Ads `google_key`, or `X-Hub-Signature-256` HMAC-SHA256 verification using `crypto.timingSafeEqual`. Enforces 7-day TRAI age guard and prior `NOT_INTERESTED` opt-out blocking.
3. **Queue Processor Endpoint:** `POST /api/calls/queue/process` accepts either an authenticated Better Auth session or a timing-safe `Authorization: Bearer <CRON_SECRET>` header.
4. **Demo Rate Limiting:** `POST /api/demo-token` uses `DistributedRateLimiter` (Upstash Redis REST when `UPSTASH_REDIS_REST_URL`/`TOKEN` are set, with fail-open fallback to bounded in-memory `FixedWindowRateLimiter`).
5. **Encrypted Provider Secrets:** `CompanyProfile.waToken` is write-only on `GET /api/company` and encrypted at rest using AES-256-GCM (`enc:v1:...`) via `ENCRYPTION_KEY` (64 hex chars).
6. **CSV Export Formula Protection:** `LeadsClient` escapes cells starting with `=`, `+`, `-`, `@`, `\t`, or `\r`.
7. **Prompt Grounding:** `buildHinglishPrompt` injects verified `CompanyProfile` facts and prohibits inventing prices, discounts, possession dates, or loan EMIs.
8. **Secrets & PII:** Keep all keys in `.env` / Cloudflare Worker secrets / VPS Docker env; never commit `.env`.
