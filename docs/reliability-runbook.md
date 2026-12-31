# Reliability Runbook

| Failure Mode | Mitigation |
|---|---|
| Duplicate Meta webhook retry | `Lead.externalLeadId` is `@unique`; duplicate deliveries return `{ deduplicated: true }` without dialing again. |
| After-hours Meta lead arrival | `POST /api/webhooks/meta` automatically enqueues a `ScheduledCall` for `getNextIstWindowStart()` (`09:00 IST`). |
| Failed outbound dial / retry | `processDueScheduledCalls()` retries with capped exponential backoff (`15m → 30m → 60m → max 240m`), pushing past-window retries to the next `09:00 IST`, and respects `maxAttempts`. |
| Runaway / pocket-dial call cost | Hard **180-second** timer in `src/agent/index.ts` disconnects automatically (both outer and inner timers cleared on shutdown). |
| Out-of-hours / stale lead dialing | `src/lib/domain/time-guard.ts` blocks outbound SIP calls outside `09:00–20:45 IST` or older than `7 days`. |
| Missing WhatsApp / Resend / Dodo / Recording keys | Services fail softly in local/demo mode (`skipped: true` / `started: false`) without crashing live calls. |
| Demo abuse / credit drain | `/api/demo-token` enforces a `10 calls/hr/IP` limit backed by Upstash Redis REST (`DistributedRateLimiter`) with bounded in-memory fallback, plus a 3-minute session cap. |
| OpenAI outage or key omitted | `src/agent/index.ts` uses `llm.FallbackAdapter` (when both OpenAI and Sarvam keys are set) for automatic mid-call failover to `sarvam-105b` (`attemptTimeout: 8.0s`, `maxRetryPerLLM: 1`). |
| Unsynced Dodo usage events | `POST /api/billing/retry` (and the **Sync Pending** button on `/dashboard/billing`) replays up to 50 unsynced `UsageRecord` rows idempotently via `dodoEventId`. |
