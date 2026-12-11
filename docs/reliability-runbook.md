# Reliability Runbook

## Failure Modes & Mitigations

| Failure | Detection | Runtime Behavior |
|---|---|---|
| CRM / webhook outage | Outbox job failure in `apps/worker` | Local PostgreSQL lead remains intact; `dispatchOutboxJob` retries with bounded exponential backoff up to `maxRetries`. |
| Concurrent slot booking | Unique index `(tenant_id, property_id, slot_start_iso)` / `ToolRuntimeError("conflict")` | Second caller receives conflict and is offered alternate slots or callback; first booking remains confirmed. |
| Transfer failure / no answer | `evaluateTransferOutcome("failed" | "timeout")` | Agent never claims transfer succeeded; creates durable callback task via `create_callback_task`. |
| Low STT confidence | `sttConfidence < 0.6` | Agent asks caller to repeat before running side-effecting tools. |
| Unknown / suspended DID | `resolveDidToTenant` returns `resolved: false` | Rejects safely without loading any other tenant's configuration. |
