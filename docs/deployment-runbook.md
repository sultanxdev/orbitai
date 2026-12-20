# Deployment Runbook (Orbit AI)

## 1. Web, Auth, APIs & Dashboard — Cloudflare Workers (`orbitai.sultanx.dev`)

- Uses `@opennextjs/cloudflare` configured in `open-next.config.ts` and `wrangler.jsonc`.
- Custom domain: `orbitai.sultanx.dev` (zone `sultanx.dev`).
- Build & deploy:
  ```bash
  npm run build:cf
  npm run deploy:cf
  ```
- Required Cloudflare Worker secrets: `DATABASE_URL`, `BETTER_AUTH_SECRET`, `BETTER_AUTH_URL`, `GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET`, `GITHUB_CLIENT_ID`, `GITHUB_CLIENT_SECRET`, `RESEND_API_KEY`, `DODO_PAYMENTS_API_KEY`, `DODO_PAYMENTS_WEBHOOK_KEY`, `DODO_PRODUCT_ID`, `LIVEKIT_URL`, `LIVEKIT_API_KEY`, `LIVEKIT_API_SECRET`, `META_APP_SECRET`, `META_WEBHOOK_VERIFY_TOKEN`.
- Verify: `GET https://orbitai.sultanx.dev/api/health` and `GET https://orbitai.sultanx.dev/api/ready`.

## 2. LiveKit Hinglish Voice Agent (`src/agent/index.ts`)

- Cannot run on Cloudflare Workers because Silero VAD uses `onnxruntime-node`.
- Deploy on **LiveKit Cloud Free** (`lk agent deploy`) or build `Dockerfile.agent` on a Node.js 22 VPS / AWS EC2.
- Required worker secrets: `DATABASE_URL`, `LIVEKIT_URL`, `LIVEKIT_API_KEY`, `LIVEKIT_API_SECRET`, `SARVAM_API_KEY`, `OPENAI_API_KEY` (optional if using `sarvam-105b`), `WHATSAPP_PHONE_NUMBER_ID`, `WHATSAPP_ACCESS_TOKEN`, `DODO_PAYMENTS_API_KEY`, `RESEND_API_KEY`.

## 3. Meta Lead Ads & SIP Note

- Point Meta Lead Ads webhook to `https://orbitai.sultanx.dev/api/webhooks/meta` with `x-api-key` from `/dashboard/property` or Meta HMAC signature.
- Never route SIP (`5060`) or RTP media (`10000–20000`) through Cloudflare's orange-cloud HTTP proxy; use LiveKit Cloud SIP or DNS-only (`grey-cloud`) records.
