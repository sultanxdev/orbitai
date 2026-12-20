# Reliability Runbook

| Failure Mode | Mitigation |
|---|---|
| Duplicate Meta webhook retry | `Lead.externalLeadId` is `@unique`; duplicate deliveries return `{ deduplicated: true }` without dialing again. |
| Runaway / pocket-dial call cost | Hard **180-second** timer in `src/agent/index.ts` disconnects automatically. |
| Out-of-hours / stale lead dialing | `src/lib/time-guard.ts` blocks outbound SIP calls outside `09:00–20:45 IST` or older than `7 days`. |
| Missing WhatsApp / Resend / Dodo keys | Services fail softly in local/demo mode (`skipped: true`) without crashing live calls. |
| Demo abuse / credit drain | `/api/demo-token` enforces an in-memory per-IP rate limit (10 calls/hour) and 3-minute session cap. |
| OpenAI key omitted | `src/agent/index.ts` automatically falls back to `sarvam-105b` via `https://api.sarvam.ai/v1` using `SARVAM_API_KEY`. |
