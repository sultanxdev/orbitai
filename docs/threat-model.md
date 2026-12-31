# Threat Model

1. **Dashboard & Owner APIs:** Protected by Better Auth session checks (`getServerSession()` in `dashboard/layout.tsx` and API route handlers). Production enforces `BETTER_AUTH_SECRET >= 32` chars outside build phase. Dashboard pages set `robots: { index: false, follow: false }`.
2. **Meta Lead Webhook:** Authenticated via per-company `x-api-key` or `X-Hub-Signature-256` HMAC-SHA256 verification using `crypto.timingSafeEqual`. Enforces 7-day TRAI age guard and prior `NOT_INTERESTED` opt-out blocking.
3. **Dodo Payments Webhook:** Fail-closed (`503` if `DODO_PAYMENTS_WEBHOOK_KEY` missing, `401` if headers/signature invalid) verified via `client.webhooks.unwrap()`.
4. **Queue Processor Endpoint:** `POST /api/calls/queue/process` accepts either an authenticated Better Auth session or a timing-safe `Authorization: Bearer <CRON_SECRET>` header.
5. **Demo Rate Limiting:** `POST /api/demo-token` uses `DistributedRateLimiter` (Upstash Redis REST when `UPSTASH_REDIS_REST_URL`/`TOKEN` are set, with fail-open fallback to bounded in-memory `FixedWindowRateLimiter`).
6. **Encrypted Provider Secrets:** `CompanyProfile.waToken` is write-only on `GET /api/company` and encrypted at rest using AES-256-GCM (`enc:v1:...`) via `ENCRYPTION_KEY` (64 hex chars).
7. **CSV Export Formula Protection:** `LeadsClient` escapes cells starting with `=`, `+`, `-`, `@`, `\t`, or `\r`.
8. **Prompt Grounding:** `buildHinglishPrompt` injects verified `CompanyProfile` facts and prohibits inventing prices, discounts, possession dates, or loan EMIs.
9. **Secrets & PII:** Keep all keys in `.env` / Cloudflare Worker secrets / LiveKit Cloud secrets; never commit `.env`.
