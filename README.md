# OrbitAI

An AI receptionist for real-estate businesses that turns inbound property enquiries into verified property matches, qualified leads and confirmed site visits.

- **Public Demo / Landing URL:** <https://orbitai.sultanx.dev>
- **Portfolio Case Study:** <https://sultanx.dev/projects/orbitai>
- **Repository:** <https://github.com/sultanxdev/orbitai>

> **Project Status (`v0.1.0` — Phase 0 Prototype):** The monorepo architecture, Zod API/tool contracts, Drizzle PostgreSQL schema, tenant-scoped property search, idempotent booking guard, bounded workflow validator, Express control-plane API, and Cloudflare Workers edge sandbox are implemented and unit-tested. Live PSTN/SIP telephony, Sarvam realtime audio transport, and dedicated customer VM provisioning require configured provider credentials and pilot validation.

## Architecture Overview

```mermaid
flowchart TB
    Caller[Caller / PSTN] --> Carrier[Indian SIP / Telephony Provider]
    Carrier --> LK[LiveKit Cloud Demo / Dedicated LiveKit SIP]
    LK --> Agent[apps/voice-agent - Conversation Controller]
    Agent --> Model[Sarvam STT / LLM / TTS Adapters]
    Agent --> Tools[packages/tool-runtime - TenantToolGateway]
    Tools --> DB[(PostgreSQL + Drizzle)]
    Agent --> Worker[apps/worker - Post-call Outbox]
    Web[apps/web - orbitai.sultanx.dev] --> API[apps/api - Control Plane API]
    API --> Tools
```

## Monorepo Structure

- `apps/web` — Cloudflare Worker serving `https://orbitai.sultanx.dev`, `/health`, `/ready`, `/robots.txt`, `/sitemap.xml`, and `/api/v1/demo/properties` (synthetic Gurgaon dataset).
- `apps/dashboard` — Authenticated client workspace & internal operator console (`noindex`, RBAC-enforced) prepared for `app.orbitai.sultanx.dev`.
- `apps/api` — Express.js control-plane API with RBAC, tenant scoping, CSV import, workflow publish/rollback, OpenAPI catalog, and HMAC-verified CRM webhooks.
- `apps/voice-agent` — LiveKit dispatch boundary, `VoiceCallController`, Sarvam STT/TTS/LLM adapter with barge-in `AbortSignal` & stage latency snapshots.
- `apps/worker` — Asynchronous outbox/post-call job processor and plan usage/overage rating (`rateCallUsage`).
- `packages/contracts` — Shared Zod schemas, call lifecycle events, and OpenAPI path catalog.
- `packages/database` — Drizzle ORM PostgreSQL schema with tenant scoping and double-booking unique constraints.
- `packages/auth` — Role permissions and `assertTenantAccess` cross-tenant boundary enforcement.
- `packages/agent-config` — Versioned JSON workflow validator blocking unsafe expressions and broken graph edges.
- `packages/property-retrieval` — Authoritative structured property search excluding sold/reserved/inactive listings and flagging stale data.
- `packages/tool-runtime` — Idempotent `TenantToolGateway` for search, lead capture, slot lookup, booking, and callbacks.
- `packages/telephony` — E.164 DID-to-tenant routing and transfer fallback evaluation.
- `packages/integrations` — HMAC-SHA256 webhook verification, replay window, deduplication, and outbox dispatcher.
- `packages/observability` — Structured JSON logger with automatic phone-number and secret redaction.

## Quick Start

### Prerequisites

- Node.js `>= 22.0.0`
- pnpm `>= 10.0.0`

### Install & Verify

```bash
cp .env.example .env
pnpm install
pnpm lint
pnpm typecheck
pnpm test
pnpm build
```

### Run Services Locally

```bash
# Start synthetic voice conversation simulation
pnpm dev:agent

# Start control-plane Express API (default port 4000)
pnpm dev:api
```

## Documentation

- [PRD](docs/PRD.md) (full spec in [real_estate_voice_ai_prd.md](real_estate_voice_ai_prd.md))
- [Tech Stack](docs/TECH_STACK.md)
- [High-Level Design](docs/HLD.md)
- [Database Design](docs/database-design.md)
- [API Specification](docs/api-specification.md)
- [Call Lifecycle](docs/call-lifecycle.md)
- [Threat Model](docs/threat-model.md)
- [Deployment Runbook](docs/deployment-runbook.md)
- [Reliability Runbook](docs/reliability-runbook.md)
- [Benchmark Report](docs/benchmark-report.md)
- [Launch & Resume Checklist](real_estate_voice_ai_launch_and_resume_checklist.md)

## Known Limitations (v0.1.0)

- Live SIP trunking and Sarvam audio streaming require active provider credentials (`LIVEKIT_*`, `SARVAM_API_KEY`) and a real Indian telephony route before production calls.
- Public edge sandbox (`/api/v1/demo/properties`) uses synthetic Gurgaon listings (`synthetic: true`).
- Benchmark metrics will be published in `docs/benchmark-report.md` only after real SIP + STT + LLM + TTS test runs are recorded.
# Real-Estate-Voice-AI
