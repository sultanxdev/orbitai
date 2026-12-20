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

```text
src/
├── agent/                  # LiveKit Node.js 22 Hinglish voice worker
│   ├── index.ts
│   ├── prompt.ts
│   ├── tools.ts
│   └── whatsapp.ts
├── app/                    # Next.js 16.5 App Router (zero URL change via route groups)
│   ├── (marketing)/        # /, /demo
│   ├── (auth)/             # /login, /signup, /forgot-password, /reset-password
│   ├── (dashboard)/        # /dashboard, /dashboard/leads, /dashboard/property, /dashboard/billing
│   ├── api/                # auth, health, ready, demo-token, call, company, leads, billing, webhooks
│   ├── globals.css
│   └── layout.tsx
├── components/             # Grouped by feature domain
│   ├── auth/               # AuthForms
│   ├── billing/            # BillingClient
│   ├── dashboard/          # DashboardShell, DashboardLayoutClient, OverviewClient, PropertySettingsClient
│   ├── leads/              # LeadsClient
│   └── voice/              # VoiceDemoClient
├── lib/                    # Core utilities grouped by concern
│   ├── auth/               # auth, auth-client, session
│   ├── billing/            # dodo
│   ├── db/                 # prisma (PrismaNeon adapter)
│   ├── domain/             # lead-scoring, time-guard
│   ├── email/              # resend
│   └── voice/              # livekit
└── types/                  # Shared domain TypeScript interfaces
```

- `prisma/` — Single-company schema (`User`, `Session`, `Account`, `Verification`, `CompanyProfile`, `Lead`, `Call`, `UsageRecord`) and `seed.ts`.
- `benchmarks/` — Golden Hinglish voice evaluation scenarios (`golden-scenarios.json`).
- `docs/` — PRD, HLD, API spec, database design, call lifecycle, reliability, threat model, and deployment runbook.
- `infra/` — Local Postgres Docker Compose, optional agent VPS compose, and LiveKit SIP trunk template.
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
