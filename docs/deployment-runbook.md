# Deployment Runbook (Orbit AI)

## 1. Web, Auth, APIs & Dashboard — Cloudflare Workers (`orbitai.sultanx.dev`)

- Uses `@opennextjs/cloudflare` configured in `open-next.config.ts` and `wrangler.jsonc`.
- Build & deploy:
  ```bash
  npm run build:cf
  npm run deploy:cf
  ```
- Note: `wrangler@4.176.0` requires **Node.js `>=22.19.0`** for `npm run build:cf`.
- Required Cloudflare Worker secrets: `DATABASE_URL`, `BETTER_AUTH_SECRET`, `BETTER_AUTH_URL`, `LIVEKIT_URL`, `LIVEKIT_API_KEY`, `LIVEKIT_API_SECRET`.
- Recommended/optional secrets: `ENCRYPTION_KEY`, `RESEND_API_KEY`, `META_APP_SECRET`, `META_WEBHOOK_VERIFY_TOKEN`, `UPSTASH_REDIS_REST_URL`, `UPSTASH_REDIS_REST_TOKEN`, `CRON_SECRET`, `GOOGLE_CLIENT_ID`/`SECRET`, `GITHUB_CLIENT_ID`/`SECRET`.
- Verify: `GET https://orbitai.sultanx.dev/api/health` and `GET https://orbitai.sultanx.dev/api/ready`.

## 2. LiveKit Server — Testing vs. Production

- **Testing (LiveKit Cloud Free):** Create a project at `cloud.livekit.io` and use `LIVEKIT_URL="wss://<project>.livekit.cloud"`.
- **Production (Self-Hosted LiveKit on VPS):**
  - Run LiveKit Server via Docker on a Linux VPS behind TLS (e.g. Caddy/Nginx) for `wss://livekit.yourdomain.com`.
  - Expose LiveKit ports directly (**do NOT proxy media/SIP through Cloudflare orange-cloud**): `7880/tcp` (signal), `7881/tcp` (ICE/TCP), `50000–60000/udp` (WebRTC RTP media), plus SIP `5060/udp` & RTP `10000–20000/udp` on the LiveKit SIP bridge.
  - Switch `LIVEKIT_URL`, `LIVEKIT_API_KEY`, and `LIVEKIT_API_SECRET` on both Web and Voice Worker to your VPS instance — zero code changes required.

## 3. LiveKit Hinglish Voice Worker (`src/agent/index.ts`)

- Cannot run on Cloudflare Workers because Silero VAD uses `onnxruntime-node`.
- Run via `Dockerfile.agent` (`docker compose -f infra/deployment/docker-compose.prod.yml up -d --build`) on the same/nearby VPS, or on LiveKit Cloud Agents during testing.
- Required worker secrets: `DATABASE_URL`, `LIVEKIT_URL`, `LIVEKIT_API_KEY`, `LIVEKIT_API_SECRET`, `SARVAM_API_KEY`, `OPENAI_API_KEY` (optional if using `sarvam-105b`).
- Optional worker secrets: `ENCRYPTION_KEY`, `WHATSAPP_PHONE_NUMBER_ID`, `WHATSAPP_ACCESS_TOKEN`, `RESEND_API_KEY`, `ENABLE_CALL_RECORDING`, `RECORDING_S3_*`, `RECORDING_PUBLIC_BASE_URL`.

## 4. Meta Ads, Google Ads & Queue Cron

- **Meta Lead Ads / Website Forms / Google Ads Lead Form Extension:** Point webhook URL to `https://orbitai.sultanx.dev/api/webhooks/leads` (or `/api/webhooks/meta`).
  - Meta: send `X-Hub-Signature-256` (`META_APP_SECRET`) or `x-api-key` from `/dashboard/property`.
  - Google Ads: paste your `/dashboard/property` webhook API key into the Lead Form Extension `Key` field (`google_key`).
- **After-Hours / Retry Queue Cron:** Trigger `POST https://orbitai.sultanx.dev/api/calls/queue/process` with `Authorization: Bearer <CRON_SECRET>` every 15 minutes during `09:00–20:45 IST`.
