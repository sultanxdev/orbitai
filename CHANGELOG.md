# Changelog

All notable changes to this project will be documented in this file.

The format follows [Keep a Changelog](https://keepachangelog.com/en/1.1.0/) and [Semantic Versioning](https://semver.org/).

## [Unreleased]

### Added
- PostgreSQL Drizzle migration (`packages/database/migrations/0000_initial.sql`), `PostgresToolRepository` with transactional slot locking, and seed script (`db:seed`).
- Sarvam STT/TTS/LLM fetch adapters (`SarvamSpeechAdapter`) with `AbortSignal` barge-in cancellation, `buildLatencySnapshot`, silence bounds, and `dispatchInboundCallSession`.
- Control-plane CSV import (`POST /api/v1/properties/import`), workflow rollback, `/api/v1/callbacks`, and `/api/v1/usage` routes.
- Authenticated client & operator dashboard app (`apps/dashboard`) enforcing `noindex` and RBAC.
- Golden evaluation scenarios (`benchmarks/datasets/golden-scenarios.json`) and usage rating (`rateCallUsage`).
- Dedicated single-tenant VM Docker Compose recipe (`infra/deployment/docker-compose.prod.yml`).

## [0.1.0] - 2026-12-11

### Added
- Initial Phase 0 monorepo scaffold (`apps/web`, `apps/api`, `apps/voice-agent`, `apps/worker`, and 9 shared `packages/*`).
- Public edge landing & synthetic inventory lookup sandbox deployed to Cloudflare Workers at `https://orbitai.sultanx.dev` (OrbitAI).
- Drizzle PostgreSQL schema with tenant isolation and double-booking uniqueness constraints.
- Zod-validated voice tool gateway (`TenantToolGateway`) with idempotent lead capture and site-visit booking.
- Bounded workflow JSON validator rejecting missing edges and unsafe script patterns.
- Structured logger with phone-number and secret redaction, webhook HMAC verification, and DID-to-tenant routing.
- Architecture documentation pack (`docs/`), local Docker Compose (`infra/docker/`), and GitHub Actions CI workflow.
