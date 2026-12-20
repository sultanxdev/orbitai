# Orbit AI

Single-repo Hinglish Real Estate Voice AI Agent built with **Next.js 16.5**, **Tailwind CSS 4**, **Better Auth**, **Resend**, **Dodo Payments**, **Neon PostgreSQL (Prisma)**, and **LiveKit Agents + Sarvam AI** — deployed to **Cloudflare Workers (`orbitai.sultanx.dev`)** via OpenNext and **LiveKit Cloud Free** for the voice worker.

> **No monorepo. No complex multi-tenant SaaS bloat.** One clean repository for one company/project profile, editable live from the owner dashboard.

## Architecture

```mermaid
flowchart LR
    Meta["Meta Lead Ad / Form"] --> Webhook["POST /api/webhooks/meta"]
    Webhook --> DB[("Neon PostgreSQL")]
    Webhook --> LK["LiveKit Cloud + SIP"]
    LK <--> Agent["src/agent (Node 22 + Sarvam)"]
    Agent --> DB
    Agent --> WA["WhatsApp Brochure"]
    Agent --> Dodo["Dodo Usage Events"]
    Owner["Company Owner"] --> Dash["Dashboard (Better Auth + Resend)"]
    Dash --> DB
```

## Repo Structure

- `src/app/` — Next.js 16.5 App Router pages (`/` landing, `/login`, `/signup`, `/forgot-password`, `/reset-password`, `/demo`, `/dashboard/*`) and API routes.
- `src/agent/` — Standalone LiveKit Node.js 22 voice agent (`Silero VAD → Sarvam saaras:v3 codemix → OpenAI / Sarvam-105B → Sarvam bulbul:v3`) with 180s max call timer, hot-lead scoring, WhatsApp brochure trigger, and Dodo per-minute reporting.
- `src/components/` — Voice demo UI, Better Auth forms, owner dashboard shell, analytics overview, leads table, property data editor, and billing page.
- `src/lib/` — Prisma (`PrismaNeon` adapter), Better Auth, Resend email templates, Dodo Payments SDK, LiveKit token/SIP dispatch, TRAI IST time guards, and Hot/Warm/Cold lead scoring.
- `prisma/` — Single-company schema (`User`, `Session`, `Account`, `Verification`, `CompanyProfile`, `Lead`, `Call`, `UsageRecord`) and `seed.ts`.
- `benchmarks/` — Golden voice evaluation dataset (`golden-scenarios.json`).
- `docs/` — PRD, HLD, ADRs, deployment & reliability runbooks.
- `infra/` — Docker Compose and LiveKit SIP trunk templates.
- `tests/` — Unit tests for lead scoring, TRAI calling guards, and Hinglish prompt compliance.

## Quick Start

```bash
cp .env.example .env
npm install --legacy-peer-deps
npm run db:push
npm run db:seed

# Terminal 1: Next.js app (web, auth, billing, dashboard)
npm run dev

# Terminal 2: LiveKit Hinglish Voice Agent worker
npm run dev:agent
```

Open:
- `http://localhost:3000/demo` — Live browser Hinglish voice call demo (no SIP needed)
- `http://localhost:3000/login` — Sign in with Google, GitHub, or email/password
- `http://localhost:3000/dashboard` — Owner analytics, hot leads, best lead spotlight, property data, and Dodo usage billing

## Deployment

- **Web / API / Dashboard (Cloudflare Workers via OpenNext):** `npm run deploy:cf` (`orbitai.sultanx.dev`)
- **LiveKit Voice Agent Worker:** Deploy `Dockerfile.agent` / `src/agent/index.ts` on **LiveKit Cloud Free** (`lk agent deploy`) or any Node.js 22 VPS.

## Scripts

- `npm run typecheck` — `prisma generate && tsc --noEmit`
- `npm test` — Runs `tests/*.test.ts`
- `npm run build` — `prisma generate && next build`
- `npm run build:cf` — `prisma generate && opennextjs-cloudflare build`
