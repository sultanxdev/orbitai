# OrbitAI — Single-Worker, Multi-Project (Config-Driven) Architecture

This document defines the production 3-layer hierarchy (**Workspace → Project → AdFormMapping**) implemented on branch `feat/multi-project-architecture`.

## Core Principle

**Do not run separate voice AI agent servers or deployments per ad or per project.**

OrbitAI runs **one** persistent Node.js 22 LiveKit voice worker (`src/agent/index.ts`). API keys, SIP trunk settings, and notification providers are configured **once** at the `Workspace` level, while project facts, opening hooks, voice/language overrides, and RAG knowledge are hydrated dynamically **per call** from ID-only LiveKit dispatch metadata.

## 3-Layer Hierarchy

| Layer | Cardinality | Owns | Why |
|---|---|---|---|
| **1. Workspace** | 1 default (`id = "default"`), multi-tenant ready | Shared encrypted `ProviderCredential`s (primary + secondary failover), `MetaConfig`, kill switch (`isDialingPaused`), daily call caps, IST hours, branding/theme tokens, default voice/language/agent name | Configured once; reused by every project and ad |
| **2. Project** | Many per workspace | Structured property facts (`location`, `reraId`, `minPriceLakhs`, `maxPriceLakhs`, `bhkConfigs`, `brochureUrl`, `mapsUrl`), optional agent/voice/language/`dictId` overrides, sales rep alert targets, `isDefaultFallback` safety net, future `pgvector` knowledge docs | Prevents mixing prices or brochures between properties |
| **3. AdFormMapping** | Many per project | `metaPageId`, `metaFormId` (unique webhook routing key), `campaignName`, custom `openingHook`, `fieldMapJson`, `autoDialEnabled` | Supports 3–5 Meta Lead Ad forms per property with offer-specific intros |

### Config Resolution Order

`Env Fallback` → `Workspace Defaults (Shared APIs & Settings)` → `Project Overrides` → `AdFormMapping Opening Hook`

## Contact vs. Enquiry Separation

- **`Contact`** (unique on `[workspaceId, phoneE164]`): stores person-level `optedOut` and `lastDialedAt` (atomic 15-minute anti-double-dial cooldown).
- **`Enquiry`**: represents one specific ad/project submission (`metaLeadgenId` unique idempotency key), linked to `Project` and optional `AdFormMapping`, with its own score (`0–100`), heat (`HOT | WARM | COLD`), status, calls, and scheduled retries.

## Security Guarantees

1. **ID-only LiveKit dispatch metadata:** Only `{ workspaceId, projectId, adFormMappingId, enquiryId, contactId, mode }` is passed to LiveKit dispatch — decrypted secrets (`waToken`, OpenAI/Sarvam keys) are **never** serialized into room metadata.
2. **Fail-closed encryption in production:** `src/lib/security/crypto.ts` throws if `ENCRYPTION_KEY` is missing in production (`NODE_ENV === "production"` outside build phase).
3. **Private auth + Request Access mode:** `ALLOW_SIGNUP` defaults to closed in production (plus `ALLOWED_EMAILS` allowlist), `POST /api/demo-token` requires admin session unless `ENABLE_PUBLIC_LIVE_DEMO="true"`, and public visitors use `/request-access` (persisted in `AccessRequest` + Resend email + WhatsApp `wa.me` / optional Cloud API alert).
4. **Closure-scoped voice tools:** `workspaceId`, `projectId`, and `enquiryId` are bound in TypeScript closures so the LLM cannot spoof tenant or project scope. Every tool invocation is logged to `ToolCallLog`.

## Expand → Migrate → Contract Rollout

This branch uses a **zero-downtime additive schema migration**:
- New 3-layer models (`Workspace`, `ProviderCredential`, `MetaConfig`, `Project`, `AdFormMapping`, `UnmappedAdForm`, `Contact`, `Enquiry`, `ToolCallLog`, `WebhookEvent`, `AccessRequest`) coexist cleanly alongside legacy `CompanyProfile` and `Lead` so existing production rows and the landing page remain intact during rollout.
- New Meta/Projects/Settings/Requests flows write to the 3-layer models. Once live data is backfilled and verified, legacy tables can be dropped in a follow-up contraction migration.
- `dodopayments` package is removed from `package.json`; local call usage tracking continues in `UsageRecord`.

## Dashboard Navigation

- `Overview` (`/dashboard`)
- `Enquiries` (`/dashboard/leads`)
- `Projects` (`/dashboard/projects`) — Overview, Ad Forms + Unmapped Form banner, Agent Override
- `Requests` (`/dashboard/requests`) — Portfolio Request Access inbox
- `Usage & Costs` (`/dashboard/billing`)
- `Settings` (`/dashboard/settings`) — Branding & Theme, API Keys & Failover, Meta Configuration, Guardrails & Kill Switch
