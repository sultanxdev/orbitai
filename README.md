<div>

# Orbit AI - Hinglish Real Estate Voice AI Agent

A single-repo, single-company Hinglish Voice AI calling agent for Indian real estate teams. When a homebuyer submits a **Meta Lead Ad**, **Google Ads Lead Form**, or website enquiry, Orbit AI saves the lead to PostgreSQL, automatically calls the buyer within ~30 seconds, qualifies intent (`HOT | WARM | COLD`), sends WhatsApp brochures, and tracks internal call usage/costs locally (**no payment gateway**).

## Built With

<p>
  <img src="https://cdn.jsdelivr.net/gh/devicons/devicon/icons/nextjs/nextjs-original.svg" width="24" height="24" alt="Next.js" align="center" />
  <strong>Next.js 16.5</strong>
  &nbsp;&nbsp;&nbsp;
  <img src="https://cdn.jsdelivr.net/gh/devicons/devicon/icons/typescript/typescript-original.svg" width="24" height="24" alt="TypeScript" align="center" />
  <strong>TypeScript</strong>
  &nbsp;&nbsp;&nbsp;
  <img src="https://cdn.jsdelivr.net/gh/devicons/devicon/icons/nodejs/nodejs-original.svg" width="24" height="24" alt="Node.js" align="center" />
  <strong>Node.js 22</strong>
  &nbsp;&nbsp;&nbsp;
  <img src="https://cdn.jsdelivr.net/gh/devicons/devicon/icons/postgresql/postgresql-original.svg" width="24" height="24" alt="PostgreSQL" align="center" />
  <strong>PostgreSQL (Neon)</strong>
  &nbsp;&nbsp;&nbsp;
  <img src="https://cdn.jsdelivr.net/gh/devicons/devicon/icons/prisma/prisma-original.svg" width="24" height="24" alt="Prisma" align="center" />
  <strong>Prisma</strong>
  &nbsp;&nbsp;&nbsp;
  <img src="https://cdn.jsdelivr.net/gh/devicons/devicon/icons/cloudflare/cloudflare-original.svg" width="24" height="24" alt="Cloudflare" align="center" />
  <strong>Cloudflare Workers</strong>
  &nbsp;&nbsp;&nbsp;
  <img src="https://cdn.jsdelivr.net/gh/devicons/devicon/icons/docker/docker-original.svg" width="24" height="24" alt="Docker" align="center" />
  <strong>Docker</strong>
</p>

<br/>

[Overview](#platform-overview) •
[Architecture](#system-architecture) •
[Call Lifecycle](#call-lifecycle-sequence) •
[Engineering](#core-system-design) •
[Security](#security--reliability) •
[Metrics](#engineering-metrics) •
[Trade-offs](#system-design-trade-offs) •
[Quick Start](#quick-start)

</div>

---

## Platform Overview

Orbit AI is a focused, single-company (non-monorepo, non-multi-tenant) custom Hinglish Voice AI calling agent deployed at `orbitai.sultanx.dev` — built for **one** real estate client/business and as a production-grade portfolio project (expandable to multi-tenant SaaS later if scaling to 10–15+ clients). It connects Meta Ads and Google Ads lead forms to a real-time LiveKit + Sarvam AI voice worker (**LiveKit Cloud** for testing, **self-hosted LiveKit VPS** for production), logs structured qualification data and transcripts into Neon PostgreSQL, alerts the owner on high-intent leads, and tracks internal call usage/costs locally.

### The Problem

Indian real estate channel partners and regional builders lose high-value ad leads due to slow and inconsistent follow-up:

- **Delayed callbacks:** Enquiries arriving in the evening, on weekends, or during ad spikes often wait hours for a telecaller response.
- **Unstructured qualification:** Manual notes rarely capture BHK preference, budget, purpose (`self_use` vs. `investment`), and site-visit slots consistently.
- **Compliance risk:** Calling stale lists or dialing outside Indian calling hours increases DND complaints and number blocks.
- **Cost leakage:** Uncapped AI voice calls or unbilled client minutes quickly erode margins on pay-as-you-go APIs.

### The Solution

Orbit AI separates the **edge web/API control plane** from the **real-time voice worker** inside one clean repository:

- **Next.js 16.5 on Cloudflare Workers (`@opennextjs/cloudflare`)** handles the marketing site, `/demo` browser voice call, owner dashboard, Better Auth, Meta/Dodo webhooks, and outbound SIP triggers.
- **LiveKit Voice Worker (`src/agent/`) on Node.js 22 / LiveKit Cloud** runs the persistent audio loop (`Silero VAD → Sarvam saaras:v3 → gpt-4o-mini / sarvam-105b → Sarvam bulbul:v3`) with mid-call tool execution.
- **Neon PostgreSQL + Prisma** stores auth tables alongside a single `CompanyProfile`, `Lead`, `Call`, and `UsageRecord`.

### Product Overview

![Orbit AI Platform Overview](./docs/hero.svg)

---

## Key Features

- **Shareable Browser Voice Demo (`/demo`):** Lets prospective buyers or builders talk to the Hinglish AI agent directly in the browser before connecting any phone number or SIP trunk.
- **Unified Lead Webhook (`POST /api/webhooks/leads` & `/api/webhooks/meta`):** Accepts Meta Lead Ads, Google Ads Lead Form Extension (`user_column_data` + `google_key`), and website forms. Saves to PostgreSQL first, deduplicates via unique `externalLeadId`, normalizes Indian numbers to E.164 (`+91`), and triggers outbound SIP calls (~30s target) or queues after-hours leads for `09:00 IST`.
- **TRAI Compliance Guards:** Enforces the **09:00–20:45 IST** calling window, a **7-day enquiry age limit** on manual calls, recorded-call disclosure in the opening line, and immediate opt-out termination.
- **Natural Hinglish Voice Pipeline:** Combines Silero VAD (prewarmed once per worker), Sarvam `saaras:v3` (`codemix`, `hi-IN`) STT, OpenAI `gpt-4o-mini` with automatic fallback to `sarvam-105b`, and Sarvam `bulbul:v3` (`priya`) TTS.
- **In-Call Tool Calling:** Executes strongly typed Zod tools during the conversation: `save_lead`, `send_brochure` (WhatsApp Cloud API), and `end_call`.
- **Deterministic Lead Scoring:** Computes a `0–100` score and ranks every lead as `HOT` (`>= 75`), `WARM` (`>= 40`), or `COLD` (`< 40`), surfacing the highest-priority active lead.
- **Local Usage & Call Cost Tracker (`/dashboard/billing`):** Rounds call duration up to **30-second (`0.5 min`) pulses** and stores `UsageRecord` rows locally in PostgreSQL to estimate API/telephony spend — **no payment gateway / no card charging**.
- **Owner Authentication & Transactional Email:** Uses Better Auth (email/password plus optional Google & GitHub OAuth) and Resend for welcome emails, password resets, and `HOT` lead alerts.
- **Owner Dashboard (`/dashboard`):** Provides overview KPIs, best-lead highlight, filterable leads & transcript drawer, property knowledge settings (no redeploy needed), and metered billing views.

---

## System Architecture

Orbit AI keeps the web/API layer at the Cloudflare edge while running the persistent WebRTC voice worker on Node.js 22 (LiveKit Cloud or Docker).

![Orbit AI System Architecture](./docs/architecture.svg)

### Architecture Components

| Component | Runtime | Responsibility |
|---|---|---|
| Meta Lead Ad / Web Form | External | Submits buyer name, phone, and `externalLeadId` to Orbit AI. |
| Webhook & API Routes | Cloudflare Workers (Next.js 16.5) | Verifies auth/signatures, deduplicates leads, checks TRAI guards, and triggers dispatch. |
| Better Auth | Cloudflare Workers | Manages owner sessions, email/password, Google/GitHub OAuth, and reset tokens. |
| LiveKit Cloud & SIP Bridge | LiveKit Cloud | Hosts WebRTC rooms, browser `/demo` audio, and outbound PSTN SIP dialing. |
| Hinglish Voice Worker | Node.js 22 (`src/agent/`) | Runs Silero VAD, Sarvam STT/TTS, LLM fallback, 180s cap, tools, and post-call hooks. |
| Neon PostgreSQL + Prisma | Serverless Postgres | Stores 4 Better Auth models + 4 Orbit AI models via `@prisma/adapter-neon`. |
| Dodo Payments | External API | Receives metered `usageEvents.ingest()` pulses and creates checkout sessions. |
| WhatsApp Cloud API & Resend | External APIs | Sends project PDF/Maps brochure templates, welcome/reset emails, and `HOT` lead alerts. |
| Owner Dashboard | React 19 + Tailwind CSS 4 | Displays ranked leads, transcripts, call summaries, property editor, and billing totals. |

### Runtime Responsibilities

**Lead Intake & Guard Layer**

Validates incoming webhooks (`x-api-key` or `X-Hub-Signature-256`), normalizes Indian mobile numbers to `+91XXXXXXXXXX`, prevents duplicate leads, and blocks outbound calls outside `09:00–20:45 IST` or past the 7-day enquiry window.

**Real-Time Voice Layer (`src/agent/`)**

Runs **outside** Cloudflare Workers on Node.js 22 because persistent LiveKit WebRTC agent workers and Silero VAD require a long-lived process. Hydrates live property facts from `CompanyProfile` (`id = "default"`) at call start.

**Data & Billing Layer**

Persists calls, transcripts, qualification fields, and metered usage records in PostgreSQL. Uses unique constraints (`roomName`, `dodoEventId`, `callId`, `externalLeadId`) for idempotent writes.

**Presentation Layer**

Serves the landing page (`/`), browser voice demo (`/demo`), auth flows (`/login`, `/signup`, `/forgot-password`, `/reset-password`), and protected owner dashboard (`/dashboard/*`).

---

## Call Lifecycle Sequence

The diagram below traces a lead from initial webhook submission through real-time Hinglish qualification, mid-call actions, post-call billing, and dashboard inspection.

![Orbit AI Call Lifecycle Sequence](./docs/sequence.svg)

### Execution Steps

1. **Lead Submission:** Meta Lead Ad or website form sends `POST /api/webhooks/meta`.
2. **Auth & Compliance Check:** API verifies `x-api-key` or Meta `X-Hub-Signature-256`, normalizes phone to `+91`, and checks the `09:00–20:45 IST` window.
3. **Deduplication & Persistence:** API checks `externalLeadId` uniqueness and creates the `Lead` row in Neon PostgreSQL.
4. **LiveKit Dispatch & SIP Dial:** API calls `dispatchOutboundSipCall()` to create the room, dispatch `orbitai-hinglish-qualifier`, and dial the buyer via SIP.
5. **Worker Connects:** Node.js 22 worker joins the room with job metadata and prewarmed Silero VAD.
6. **Live Config Hydration:** Worker fetches `CompanyProfile` (`id = "default"`) so edits made in `/dashboard/property` take effect without redeployment.
7. **Voice Loop:** Runs `Silero VAD → Sarvam saaras:v3 (codemix) → gpt-4o-mini / sarvam-105b → Sarvam bulbul:v3 (priya)` with `userAwayTimeout: 15` and a hard `180s` cap.
8. **Lead Qualification Tool:** LLM invokes `save_lead()` to score and update the buyer in PostgreSQL and stream live updates over LiveKit data topic `lead-events`.
9. **WhatsApp Brochure Tool:** LLM invokes `send_brochure()` to send the PDF brochure and Google Maps pin via Meta WhatsApp Cloud API (if configured).
10. **Post-Call Persistence:** Shutdown callback upserts `Call` (duration, `billedMinutes`, summary, transcript) and `UsageRecord`.
11. **Metering & Alerts:** Worker reports metered minutes to Dodo Payments (`call.minute`) and emails `ownerAlertEmail` via Resend when `heat === "HOT"`.
12. **Dashboard Read:** Authenticated owner loads `/dashboard`, `/dashboard/leads`, and `/dashboard/billing`.
13. **Ranked Visibility:** PostgreSQL returns leads ordered by heat/score, call transcripts, and metered usage totals.

---

## Core System Design

The following design decisions enforce compliance, predictable scoring, cost safety, and clean single-repo deployment.

### 1. Deterministic Hot / Warm / Cold Lead Scoring

Rather than trusting an LLM to output arbitrary priority labels, Orbit AI scores every lead deterministically from structured qualification fields.

**Scoring rules:**

| Signal | Points |
|---|---:|
| Status: `VISIT_BOOKED` | `+55` |
| Status: `QUALIFIED` | `+30` |
| Status: `NEW` | `+10` |
| `visitSlot` provided | `+15` |
| `budget` provided | `+12` |
| `bhk` provided | `+8` |
| `purpose === "self_use"` | `+8` |
| `purpose === "investment"` | `+5` |
| `brochureSent === true` | `+2` |
| Status: `NOT_INTERESTED` | Overrides to `5` (`COLD`) |

**Heat thresholds:**

$$
score = \min\left(100,\; \max\left(0,\; \sum w_i \cdot x_i\right)\right)
$$

- `HOT`: `score >= 75`
- `WARM`: `40 <= score < 75`
- `COLD`: `score < 40`

`pickBestLead()` excludes `NOT_INTERESTED` leads and sorts by descending `score`, breaking ties by most recent `createdAt`.

Implementation: [src/lib/domain/lead-scoring.ts](./src/lib/domain/lead-scoring.ts)

### 2. TRAI Calling Window & Phone Normalization

Every outbound dial path checks Indian regulatory constraints before touching LiveKit SIP:

- **Calling window:** `09:00` (`540 min`) to `< 20:45` (`1245 min`) in `Asia/Kolkata` (IST).
- **Enquiry age limit:** Manual outbound calls (`POST /api/call`) reject leads older than **7 days**.
- **Phone normalization:** Accepts 10-digit Indian mobile numbers starting with `6–9`, `0`-prefixed 11-digit numbers, or `91`-prefixed 12-digit numbers and normalizes to E.164 (`+91XXXXXXXXXX`).

Implementation: [src/lib/domain/time-guard.ts](./src/lib/domain/time-guard.ts)

### 3. Hard Call Cap & Automatic LLM Fallback

To prevent runaway API bills during testing or live traffic, `src/agent/index.ts` enforces:

- **Max duration timer:** Auto-says a polite closing message at `180,000 ms` (`180s`) and shuts down the room 3 seconds later.
- **User-away timeout:** Configured via `userAwayTimeout: 15` seconds on `AgentSession`.
- **LLM provider fallback:** Uses `LLM_BASE_URL` if set, else OpenAI `gpt-4o-mini` if `OPENAI_API_KEY` is present, else automatically routes to Sarvam's OpenAI-compatible endpoint (`https://api.sarvam.ai/v1`) using `sarvam-105b`.

Implementation: [src/agent/index.ts](./src/agent/index.ts)

### 4. 30-Second Pulse Billing & Dodo Usage Ingestion

Call durations are rounded up to the nearest 30-second (`0.5 min`) pulse:

$$
billedMinutes = \left\lceil \frac{durationSec}{30} \right\rceil \times 0.5
$$

$$
amountInr = billedMinutes \times ratePerMinuteInr
$$

At shutdown, the worker builds an idempotent event ID (`call_${roomName}`), calls `reportCallUsageToDodo()`, and upserts `UsageRecord` keyed on unique `callId` and `dodoEventId`.

Implementations: [src/lib/domain/time-guard.ts](./src/lib/domain/time-guard.ts), [src/lib/billing/dodo.ts](./src/lib/billing/dodo.ts)

### 5. Dual-Mode Prisma Client (Neon Adapter + Standard Postgres)

`src/lib/db/prisma.ts` inspects `DATABASE_URL` at startup: when connecting to `neon.tech`, it wraps Prisma with `@prisma/adapter-neon` (`PrismaNeon`) for Cloudflare Workers compatibility; otherwise it falls back to standard `PrismaClient` for local PostgreSQL.

Implementation: [src/lib/db/prisma.ts](./src/lib/db/prisma.ts)

### 6. Graceful Degradation for Optional Integrations

WhatsApp Cloud API (`src/agent/whatsapp.ts`), Resend (`src/lib/email/resend.ts`), and Dodo Payments (`src/lib/billing/dodo.ts`) detect missing credentials and return `{ skipped: true }` cleanly instead of crashing calls during local or zero-budget demos.

---

## Security & Reliability

### Implemented Controls

- **Owner Authentication (Better Auth):** Email/password auth with optional Google & GitHub OAuth, password reset flow via Resend, production fail-fast check for `BETTER_AUTH_SECRET` (`>= 32` chars outside build phase), and dynamic `trustedOrigins`.
- **Dodo Webhook Signature Verification (`POST /api/webhooks/dodo`):** Fail-closed (`503` if `DODO_PAYMENTS_WEBHOOK_KEY` missing, `401` if headers/signature invalid) using the official SDK's `client.webhooks.unwrap()`.
- **Meta Webhook Verification & Guards (`POST /api/webhooks/meta`):** Timing-safe `x-api-key` and `hub.verify_token` checks, HMAC-SHA256 `X-Hub-Signature-256` verification, optional 7-day enquiry age guard (`enquiryCreatedAt`), and automatic opt-out blocking for previously `NOT_INTERESTED` phone numbers.
- **Encrypted Provider Secrets (`src/lib/security/crypto.ts`):** AES-256-GCM (`enc:v1:...`) encryption/decryption for `CompanyProfile.waToken` when `ENCRYPTION_KEY` (64 hex chars) is configured, with transparent backward compatibility for legacy plaintext values.
- **Idempotency Constraints:** Unique database keys on `Lead.externalLeadId`, `Call.roomName`, `UsageRecord.callId`, and `UsageRecord.dodoEventId`.
- **Bounded Demo Rate Limiting (`src/lib/security/rate-limit.ts`):** `FixedWindowRateLimiter` (`10 calls/hr/IP`) with automatic expired-key pruning and `Retry-After` headers.
- **Prompt Grounding:** `buildHinglishPrompt()` restricts the agent strictly to `CompanyProfile` facts, forbids markdown/bullets/emojis, and instructs immediate opt-out termination.
- **Health & Readiness Endpoints:** `GET /api/health` and `GET /api/ready` support uptime and database readiness checks.

### Remaining Operational Notes

- **Isolate-Local Demo Rate Limiter:** The bounded in-memory limiter resets per Cloudflare Worker isolate/restart; swap to Cloudflare KV, Durable Objects, or Upstash Redis if you need strict global limits under abuse.
- **No Payment Gateway Required:** Dodo Payments has been removed from the active runtime. Local `UsageRecord` rows track minutes and estimated INR cost internally.
- **Hybrid LiveKit Deployment:** Use **LiveKit Cloud** for fast browser `/demo` and SIP testing; switch `LIVEKIT_URL` to a **self-hosted LiveKit VPS** for production calls with zero code changes.
- **Email Verification Policy:** `requireEmailVerification` is currently `false` in `src/lib/auth/auth.ts` for fast owner onboarding; enable it if you open public signup.

---

## Owner Dashboard

The authenticated dashboard (`/dashboard/*`) uses Next.js 16.5 App Router, React 19, Tailwind CSS 4, Lucide icons, and `@livekit/components-react` for live browser voice interaction.

| Route | Purpose |
|---|---|
| `/` | Marketing landing page explaining Orbit AI's Hinglish real estate flow. |
| `/demo` | Interactive browser Voice AI demo with live transcript and extracted-field updates. |
| `/login`, `/signup`, `/forgot-password`, `/reset-password` | Better Auth sign-in, registration, and Resend password recovery flows. |
| `/dashboard` | KPI overview cards, current IST window status, and top-ranked active lead. |
| `/dashboard/leads` | Filterable & searchable lead table, manual Add Lead modal, inline status selector (re-scores automatically), delete lead, formula-safe CSV export, transcripts, and manual outbound dial trigger. |
| `/dashboard/property` | Live editor for `CompanyProfile` (project facts, pricing, brochure/Maps URLs, SIP trunk ID, write-only encrypted WhatsApp token, rate/min) plus webhook copy & key rotation. |
| `/dashboard/billing` | Metered call usage summary (`billedMinutes`, `amountInr`, Dodo sync status), checkout return banner, checkout launcher, and **Sync Pending** retry action (`POST /api/billing/retry`). |

---

## Engineering Metrics

These values reflect the **actual configured constants and thresholds** in the codebase. No synthetic latency SLAs or unverified production benchmarks are claimed.

| Metric | Value | Source / Context |
|---|---:|---|
| Max Call Duration | `180 s` | `MAX_CALL_DURATION_MS = 180_000` in `src/agent/index.ts`. |
| User-Away Timeout | `15 s` | `userAwayTimeout: 15` on `voice.AgentSession`. |
| Calling Window | `09:00–20:45 IST` | `IST_START_MINUTES = 540`, `IST_END_MINUTES = 1245` (`Asia/Kolkata`). |
| Enquiry Age Limit | `7 days` | `SEVEN_DAYS_MS` enforced in `POST /api/call`. |
| Billing Pulse Unit | `30 s (0.5 min)` | `Math.ceil(durationSec / 30) * 0.5` in `time-guard.ts`. |
| Default Usage Rate | `₹4 / min` | `ratePerMinuteInr @default(4)` in `prisma/schema.prisma`. |
| Lead Score Range | `0–100` | Clamped integer in `src/lib/domain/lead-scoring.ts`. |
| Heat Thresholds | `HOT >= 75 · WARM >= 40` | `< 40` is `COLD`; `NOT_INTERESTED` forced to `5`. |
| Demo Rate Limit | `10 calls / hr / IP` | In-memory `Map` in `src/app/api/demo-token/route.ts`. |
| Database Models | `9 tables` | 4 Better Auth + 5 Orbit AI models in `prisma/schema.prisma`. |
| Unit Tests | `20 passing` | `npm test` (`tsx --test tests/*.test.ts`). |
| App Routes Compiled | `27 routes` | Verified with `npm run build` (Next.js 16.5.3 Turbopack). |

---

## System Design Trade-offs

| Decision | Advantages | Trade-offs |
|---|---|---|
| Single non-monorepo layout | Fast navigation, one `package.json`, one Prisma schema, zero workspace hoisting bugs. | Web app and voice worker share dependencies in one install footprint. |
| Single-company schema (`id = "default"`) | Zero multi-tenant query bugs or org-switching complexity; fast MVP shipping. | Requires separate deployments or schema expansion to serve multiple independent agencies. |
| Cloudflare Workers + separate Node 22 worker | Free/low-cost global edge web hosting with persistent WebRTC/VAD audio execution. | Two deployment targets (`wrangler` + LiveKit Cloud / Docker) and Node `>=22.19` requirement for `build:cf`. |
| In-memory demo rate limiter | Zero Redis cost or setup overhead for `/demo`. | Resets per Worker isolate and restart; needs Cloudflare KV / Durable Objects / Upstash for strict global limits. |
| Deterministic lead scoring | Transparent, testable, zero extra LLM call latency or cost. | Less nuanced than semantic transcript scoring when buyers speak indirectly. |
| Synchronous post-call DB write | Simple architecture with no broker/queue to operate. | If Neon or Dodo is momentarily down during room shutdown, failed writes are logged rather than retried from a durable queue. |

### Why Split Next.js (Cloudflare) and the Voice Worker (Node.js 22)?

Edge runtimes excel at low-latency HTTP routes, auth, webhooks, and dashboards, but LiveKit's real-time agent SDK (`@livekit/agents`) and Silero VAD require a persistent Node.js process with native timers and continuous audio streaming. Keeping both in one repo while deploying them to their native runtimes avoids both serverless audio failures and unnecessary VPS overhead for the web frontend.

---

## Quick Start

### Prerequisites

- **Node.js `>=22.0.0`** (Note: `npm run build:cf` via `wrangler@4.176.0` requires **Node.js `>=22.19.0`** due to `zlib.createZstdDecompress` in `undici@8.13.1`; build on WSL/Linux CI if running older Node 22 locally.)
- PostgreSQL database (Neon free tier recommended)
- LiveKit Cloud free project (`LIVEKIT_URL`, `LIVEKIT_API_KEY`, `LIVEKIT_API_SECRET`)
- Sarvam AI API key (`SARVAM_API_KEY`)

### Local Setup

```bash
npm install
cp .env.example .env
# Fill DATABASE_URL, LIVEKIT_*, SARVAM_API_KEY, and BETTER_AUTH_SECRET

npm run db:push
npm run db:seed

# Terminal 1 — Next.js web app & API (http://localhost:3000)
npm run dev

# Terminal 2 — LiveKit Hinglish Voice AI worker
npm run dev:agent
```

### Verification Commands

```bash
npm run typecheck   # prisma generate && tsc --noEmit
npm test            # tsx --test tests/*.test.ts
npm run build       # prisma generate && next build
```

### Deployment

- **Web / API (`orbitai.sultanx.dev`):** `npm run deploy:cf` (configured in [wrangler.jsonc](./wrangler.jsonc) and [open-next.config.ts](./open-next.config.ts))
- **Voice Worker:** Deploy `src/agent/` using [Dockerfile.agent](./Dockerfile.agent) on LiveKit Cloud Agents or any Docker host ([infra/deployment/docker-compose.prod.yml](./infra/deployment/docker-compose.prod.yml))

---

## Documentation Index

| Document | Scope |
|---|---|
| [PRD.md](./docs/PRD.md) | Product scope, goals, and MVP boundary |
| [HLD.md](./docs/HLD.md) | High-level system architecture |
| [TECH_STACK.md](./docs/TECH_STACK.md) | Framework and provider choices |
| [api-specification.md](./docs/api-specification.md) | REST endpoint contracts |
| [database-design.md](./docs/database-design.md) | Schema, indexes, and relationships |
| [call-lifecycle.md](./docs/call-lifecycle.md) | Detailed call flow and edge cases |
| [deployment-runbook.md](./docs/deployment-runbook.md) | Cloudflare + LiveKit deployment steps |
| [reliability-runbook.md](./docs/reliability-runbook.md) | Failure handling and recovery guide |
| [threat-model.md](./docs/threat-model.md) | Security assumptions and threat checklist |
| [benchmark-report.md](./docs/benchmark-report.md) | Scenario evaluation framework (`benchmarks/datasets/golden-scenarios.json`) |

---

## Future Roadmap

- [x] **Dodo Webhook Signature Verification:** Validated with `client.webhooks.unwrap()` (`DODO_PAYMENTS_WEBHOOK_KEY`).
- [x] **Encrypted Provider Secrets:** AES-256-GCM encryption for `CompanyProfile.waToken` (`ENCRYPTION_KEY`).
- [x] **Enforce Meta Webhook Age & Opt-Out Check:** Applied 7-day TRAI age guard (`enquiryCreatedAt`) and `NOT_INTERESTED` re-dial block + production fail-fast `BETTER_AUTH_SECRET`.
- [x] **Complete Owner CRUD & Sync Flows:** Manual Add/Edit/Delete Lead, search, CSV export, webhook key rotation, and Dodo unsynced usage retry.
- [x] **Global Distributed Rate Limiting:** `DistributedRateLimiter` backed by Upstash Redis REST (`UPSTASH_REDIS_REST_URL`/`TOKEN`) with fail-open bounded in-memory fallback.
- [x] **Retry Queue & After-Hours Scheduler:** `ScheduledCall` Prisma model, auto-queuing outside `09:00–20:45 IST`, `/api/calls/queue` + `/api/calls/queue/process` (`CRON_SECRET` or session), and dashboard controls.
- [x] **Call Recording Storage:** Optional LiveKit Egress audio-only `.ogg` recording (`src/lib/voice/recording.ts`) to Cloudflare R2 / S3 with `<audio>` playback in the transcript drawer.
- [x] **Runtime Mid-Call LLM Failover:** `llm.FallbackAdapter` automatically fails over from `gpt-4o-mini` to `sarvam-105b` when both keys are configured.
- [x] **Offline Golden Scenario Evaluator:** 20 Hinglish real estate scenarios (`benchmarks/datasets/golden-scenarios.json`) runnable via `npm run eval:scenarios`.
- [ ] **Live PSTN Latency & Accuracy Benchmarks:** Run end-to-end audio evaluations with live LiveKit SIP, Sarvam, and OpenAI credentials and publish measured P50/P95 numbers.

---

## Project Status

Orbit AI v1.0 is feature-complete for single-company real estate Hinglish lead qualification. Core flows, security hardening (Dodo webhook verification, AES-256-GCM secret storage, production auth secret check, distributed rate limiting, TRAI guards), after-hours/retry call queue, optional LiveKit Egress call recording, mid-call LLM failover, owner CRUD/export workflows, and metered billing retry pass `npm run typecheck`, `npm test` (`20/20`), `npm run eval:scenarios` (`20/20`), and `npm run build` (`27` routes). Configure your live environment variables from `.env.example` and push the updated Prisma schema (`npm run db:push`) before deploying to `orbitai.sultanx.dev`.

---

<div align="center">

**Orbit AI — Hinglish Real Estate Voice AI Agent**

Built with Next.js 16.5, TypeScript, Node.js 22, LiveKit, Sarvam AI, Neon PostgreSQL, Better Auth, Resend, Dodo Payments, and Cloudflare Workers.

</div>
