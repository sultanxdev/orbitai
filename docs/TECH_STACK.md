# Technology Stack (Single-Repo Orbit AI)

| Layer | Selection | Notes |
|---|---|---|
| App Framework | Next.js 16.5 (App Router) + React 19 + Tailwind CSS 4 | Unified landing, auth, demo, APIs, and owner dashboard |
| Edge Hosting | Cloudflare Workers (`orbitai.sultanx.dev`) via `@opennextjs/cloudflare` | Zero-cost global HTTPS edge deployment |
| Voice Runtime | LiveKit Agents JS (`@livekit/agents` 1.12) + LiveKit Cloud Free | Runs in Node.js 22 (`Dockerfile.agent` / `lk agent deploy`) |
| Speech Pipeline | Silero VAD + Sarvam `saaras:v3` (`codemix`) + `bulbul:v3` | Low-latency Indian Hinglish STT/TTS |
| LLM | OpenAI `gpt-4o-mini` (auto-fallback to `sarvam-105b`) | Concise `<25` word spoken responses grounded in `CompanyProfile` |
| Database | Neon PostgreSQL + Prisma 6 (`@prisma/adapter-neon`) | Works seamlessly on Cloudflare Workers, Vercel, and Node 22 |
| Auth | Better Auth (`better-auth`) | Google OAuth, GitHub OAuth, Email/Password |
| Transactional Email | Resend (`resend`) | Password reset, welcome email, and hot-lead alerts |
| Billing | Dodo Payments (`dodopayments`) | Usage-based per-minute event ingestion (`usageEvents.ingest`) |
| Messaging & SIP | Meta WhatsApp Cloud API + Vobiz/Plivo SIP via LiveKit | PDF brochure + Maps pin; outbound calls inside 09:00–20:45 IST |
