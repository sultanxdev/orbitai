# High-Level Design (HLD)

## Separation of Planes

1. **Shared Control Plane (`apps/api`, `apps/web`, `apps/worker`):** Manages tenants, deployments, property inventory, leads, appointments, usage, and asynchronous CRM outbox delivery.
2. **Voice Runtime (`apps/voice-agent`):** Handles live call sessions, STT/LLM/TTS adapters, disclosure, turn handling, and calls `TenantToolGateway` for verified business actions.

## Critical Live-Call Path

`PSTN Caller -> Indian SIP Carrier -> LiveKit SIP -> Voice Call Controller -> TenantToolGateway -> PostgreSQL`

Post-call summaries, CRM webhook retries, and notifications run asynchronously via `apps/worker` so external CRM downtime never blocks the live caller or loses locally persisted leads.
