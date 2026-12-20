# High-Level Design (HLD)

Orbit AI is a single-repo, non-monorepo application split cleanly into two runtimes:

1. **Web / Auth / API / Dashboard (`src/app/` — Next.js 16.5 on Cloudflare Workers via OpenNext):** Handles Better Auth sessions, Resend emails, Dodo checkout/webhooks, Meta Lead Ad ingestion, `/demo` token minting, and the owner dashboard at `orbitai.sultanx.dev`.
2. **Voice Runtime (`src/agent/` — Node.js 22 on LiveKit Cloud Free):** Runs persistently via `Dockerfile.agent` / `lk agent deploy`, connects outbound to LiveKit Cloud, executes `Silero VAD → Sarvam saaras:v3 (codemix) → OpenAI / Sarvam-105B → Sarvam bulbul:v3`, saves leads/transcripts to Neon PostgreSQL, sends WhatsApp brochures, triggers hot-lead emails, and reports per-minute usage to Dodo Payments.

## Live-Call Path

`Meta Lead Ad → POST /api/webhooks/meta → Neon PostgreSQL → LiveKit Dispatch + SIP → src/agent (180s cap) → save_lead / send_brochure / UsageRecord → Dodo Payments`
