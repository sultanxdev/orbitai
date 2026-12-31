# Technology Stack (Single-Repo Orbit AI)

| Layer | Selection | Notes |
|---|---|---|
| App Framework | Next.js 16.5 (App Router) + React 19 + Tailwind CSS 4 | Landing page, `/demo`, auth, APIs, and owner dashboard with Inter & JetBrains Mono fonts |
| Edge Hosting | Cloudflare Workers (`orbitai.sultanx.dev`) via `@opennextjs/cloudflare` | Low-cost global HTTPS edge hosting for web/API control plane |
| Voice Runtime | LiveKit Agents JS (`@livekit/agents` 1.12) | **Testing:** LiveKit Cloud · **Production:** Self-hosted LiveKit + Docker worker on VPS |
| Speech Pipeline | Silero VAD + Sarvam `saaras:v3` (`codemix`) + `bulbul:v3` | Low-latency Indian Hinglish STT/TTS |
| LLM | `llm.FallbackAdapter`: OpenAI `gpt-4o-mini` → Sarvam `sarvam-105b` | Mid-call failover, concise `<25` word spoken replies grounded in `CompanyProfile` |
| Database | Neon PostgreSQL + Prisma 6 (`@prisma/adapter-neon`) | 9 models; works on Cloudflare Workers and Node 22 |
| Auth | Better Auth (`better-auth`) | Email/Password + runtime-gated Google & GitHub OAuth |
| Transactional Email | Resend (`resend`) | Password reset, welcome email, and `HOT` lead alerts |
| Lead Ingestion | Meta Lead Ads, Google Ads Lead Forms, website forms | Unified `/api/webhooks/leads` & `/api/webhooks/meta` |
| Messaging & SIP | Meta WhatsApp Cloud API (`v22.0`) + SIP trunk via LiveKit | PDF brochure + Maps pin; outbound calls inside `09:00–20:45 IST` |
| Cost Tracking | Local PostgreSQL `UsageRecord` | 30-second pulse internal cost estimator (no payment gateway) |
| Rate Limiting | Upstash Redis REST (optional) + bounded in-memory fallback | Zero extra npm dependencies |
| Recording | LiveKit Egress → Cloudflare R2 / S3 (optional) | Audio-only `.ogg` playback in `/dashboard/leads` |
