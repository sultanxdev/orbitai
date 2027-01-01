# OrbitAI Production Deployment Runbook

This runbook covers deploying OrbitAI's **split runtime** architecture:
- **Cloudflare Workers (`@opennextjs/cloudflare`):** Web UI, marketing site, `/request-access`, `/p/[slug]` Digital Property Kit, owner dashboard, and thin `POST /api/webhooks/meta` edge handler.
- **Node.js 22 VPS Worker (`src/agent/`):** Persistent LiveKit voice agent, `WebhookEvent` durable polling (`FOR UPDATE SKIP LOCKED`), `ScheduledCall` retry loop, and `pgvector` RAG + Vision-OCR ingestion.
- **PostgreSQL 16 + `pgvector`:** Neon (recommended for prod) or local Docker (`pgvector/pgvector:pg16`).

---

## 1. Environment Variables Checklist

### Required on Both Cloudflare Workers & Node.js 22 Worker
- `DATABASE_URL` — PostgreSQL 16 connection string with `pgvector` enabled (`CREATE EXTENSION IF NOT EXISTS vector;`)
- `ENCRYPTION_KEY` — **64-character hex string** (`openssl rand -hex 32`); **fails closed** in production if missing/invalid
- `BETTER_AUTH_SECRET` — `>= 32` chars
- `NEXT_PUBLIC_APP_URL` / `BETTER_AUTH_URL` — e.g. `https://orbitai.sultanx.dev`
- `LIVEKIT_URL`, `LIVEKIT_API_KEY`, `LIVEKIT_API_SECRET`
- `SARVAM_API_KEY` (or configure primary/secondary/tertiary keys inside `/dashboard/settings`)

### Security & Access Control
- `ALLOWED_EMAILS` — comma-separated admin emails (strict allowlist)
- `ALLOW_SIGNUP="false"` — keeps public registration closed; visitors use `/request-access`
- `ENABLE_PUBLIC_LIVE_DEMO="false"` — keeps `/api/demo-token` restricted to authenticated admins
- `CRON_SECRET` — Bearer token for maintenance / cron endpoints

### Alerts, RAG & Optional Integrations
- `TELEGRAM_BOT_TOKEN`, `TELEGRAM_ADMIN_CHAT_ID` — primary instant owner/sales rep alerts
- `RESEND_API_KEY`, `RESEND_FROM_EMAIL` — email fallback + Digital Property Kit email
- `MSG91_AUTH_KEY` / `FAST2SMS_API_KEY` — DLT transactional SMS for buyer Digital Property Kit links (no WhatsApp Business API)
- `GOOGLE_AI_API_KEY` / `OPENROUTER_API_KEY` / `GROQ_API_KEY` — OpenAI-compatible LLM failover + 768-dim embeddings + Vision-OCR
- `UPSTASH_REDIS_REST_URL`, `UPSTASH_REDIS_REST_TOKEN` — optional distributed rate limiting & instant cross-runtime `configVersion` sync
- `RECORDING_RETENTION_DAYS="60"` — automated recording cleanup window (`30`, `60`, or `90`)

---

## 2. Database Setup & Migrations

```bash
# Local dev with pgvector
docker compose -f infra/docker/docker-compose.yml up -d

# Generate Prisma Client & apply schema migrations
npx prisma generate
psql "$DATABASE_URL" -f prisma/migrations/20270101000000_phase1_cleanup_access_requests/migration.sql
psql "$DATABASE_URL" -f prisma/migrations/20270101010000_phase2_multi_project_credentials/migration.sql
psql "$DATABASE_URL" -f prisma/migrations/20270101020000_phase3_meta_durable_queue/migration.sql
psql "$DATABASE_URL" -f prisma/migrations/20270101030000_phase4_property_kit_and_tools/migration.sql
psql "$DATABASE_URL" -f prisma/migrations/20270101040000_phase5_pgvector_rag/migration.sql

# Optional: backfill existing legacy CompanyProfile & Lead data into Workspace/Project/Contact/Enquiry
npx tsx prisma/backfill-phase2.ts
```

---

## 3. Deploy Web & Thin Edge API (Cloudflare Workers)

> **Node requirement:** `wrangler@4.176.0` requires **Node.js `>=22.19`** (or deploy via GitHub Actions / WSL).

```bash
npm run build:cf
npm run deploy:cf
```

Verify:
- `GET https://orbitai.sultanx.dev/api/health` → `200 OK`
- `GET https://orbitai.sultanx.dev/api/ready` → `200 OK` (DB connected)
- `GET https://orbitai.sultanx.dev/signup` → redirects to `/request-access`

---

## 4. Deploy Persistent Voice & Durable Worker (Node.js 22 VPS)

```bash
docker compose -f infra/deployment/docker-compose.prod.yml up -d --build
```

Confirm logs show:
- `Starting Node.js durable WebhookEvent & ScheduledCall polling loops`
- LiveKit agent registered as `orbitai-hinglish-qualifier`

The Node.js worker automatically runs:
- **Every 3s:** `WebhookEvent(status='PENDING')` via `FOR UPDATE SKIP LOCKED` → Meta Graph API `v22.0` → SIP dispatch
- **Every 15s:** `KnowledgeDocument` extraction (with Vision-OCR fallback) & approved `pgvector` indexing
- **Every 60s:** `ScheduledCall` due retries & `09:00 IST` after-hours queue

---

## 5. External Cron (Optional Redundancy & Retention)

Schedule these HTTPS `POST` calls with `Authorization: Bearer $CRON_SECRET`:
- `POST https://orbitai.sultanx.dev/api/calls/queue/process` (every 2–5 min)
- `POST https://orbitai.sultanx.dev/api/maintenance/cleanup-recordings` (daily; purges expired recordings past `30/60/90` days)

---

## 6. Post-Launch Smoke Checklist

1. Log in to `/dashboard/settings`, add primary/secondary/tertiary LLM keys, and click **Test Connection** on each.
2. Confirm **Meta Configuration** callback URL & webhook secrets are saved; click **Send Test Lead** and verify the event moves `PENDING → PROCESSED/IGNORED` with recorded `callbackLatencySec`.
3. Create projects & map Meta `form_id`s in `/dashboard/projects` (keep one project marked **Fallback** for unmapped ads).
4. Upload a brochure in **Projects → Knowledge Base**, inspect/edit `EXTRACTED_PREVIEW`, click **Approve & Index**, and confirm `READY` + chunk count.
5. Run a private live voice test in `/dashboard/demo` and verify `ToolCallLog` entries appear in the call transcript drawer.
