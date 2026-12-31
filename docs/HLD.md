# High-Level Design (HLD)

Orbit AI is a single-repo, single-company custom AI calling agent split into two runtimes:

1. **Web / Auth / API / Dashboard (`src/app/` — Next.js 16.5 on Cloudflare Workers via OpenNext):** Serves the full landing page (Navbar, Hero, How It Works, Demo preview, Features, About, FAQ, CTA, Footer), `/demo` browser voice sandbox, Better Auth owner console, Meta/Google Ads lead webhooks, queue processor, and local call usage/cost tracker.
2. **Voice Runtime (`src/agent/` — Node.js 22 on LiveKit Cloud for testing or Self-Hosted LiveKit VPS for production):** Runs persistently via `Dockerfile.agent`, connects to LiveKit, executes `Silero VAD → Sarvam saaras:v3 (codemix) → FallbackAdapter (gpt-4o-mini → sarvam-105b) → Sarvam bulbul:v3`, saves leads/transcripts/optional recordings to Neon PostgreSQL, sends WhatsApp brochures, triggers `HOT` lead emails, and logs internal call usage/cost locally (no payment gateway).

## Live-Call Path

`Meta / Google Ads Form → POST /api/webhooks/leads → Save to Neon PostgreSQL → TRAI/Opt-Out Guard → LiveKit Dispatch + SIP (~30s trigger) or After-Hours ScheduledCall → src/agent (180s cap) → save_lead / send_brochure / end_call → Call + Local UsageRecord + Resend HOT Alert`
