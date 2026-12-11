# Technology Stack

| Layer | Selection | Rationale |
|---|---|---|
| Language & Runtime | TypeScript (strict) + Node.js 22+ | Shared contracts across API, voice worker, and edge; Node.js 22 baseline for LiveKit Agents JS |
| Edge / Public Landing | Cloudflare Workers (`realestate.sultanx.dev`) | Fast global HTTPS landing page, health endpoints, and synthetic sandbox |
| Control-plane API | Express.js + Zod | Modular REST routes with strict schema validation and low operational complexity |
| Voice Runtime | LiveKit Agents JS + Sarvam Adapter | Real-time audio sessions; Phase 0 uses LiveKit Cloud, paid pilots use dedicated self-hosted VMs |
| Database | PostgreSQL + Drizzle ORM (+ pgvector for docs) | Relational integrity, unique booking constraints, and typed SQL queries |
| Queue / Coordination | Redis + BullMQ | Ephemeral coordination and durable post-call / CRM outbox retries |
| Observability | Structured JSON logs + OpenTelemetry correlation IDs | Redacts caller phone numbers and credentials while preserving `tenant_id` and `call_id` |
