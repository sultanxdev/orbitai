# Threat Model

1. **Dashboard & Owner APIs:** Protected by Better Auth session checks (`getServerSession()` in `dashboard/layout.tsx` and API route handlers). Dashboard pages set `robots: { index: false, follow: false }`.
2. **Meta Lead Webhook:** Authenticated via per-company `x-api-key` or `X-Hub-Signature-256` HMAC-SHA256 verification using `crypto.timingSafeEqual`.
3. **Dodo Payments Webhook (Pre-Launch Action):** Implement `DODO_PAYMENTS_WEBHOOK_KEY` signature verification in `src/app/api/webhooks/dodo/route.ts` before enabling `live_mode`.
4. **Prompt Grounding:** `buildHinglishPrompt` injects verified `CompanyProfile` facts and explicitly prohibits inventing prices, discounts, possession dates, or loan EMIs.
5. **Secrets & PII:** Keep all keys in `.env` / Cloudflare Worker secrets / LiveKit Cloud secrets; never commit `.env`.
