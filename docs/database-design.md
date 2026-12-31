# Database Design

Defined in [prisma/schema.prisma](../prisma/schema.prisma) using Prisma 6 + Neon PostgreSQL (`@prisma/adapter-neon`).

## Models (9 tables)

- **Better Auth (4):** `User`, `Session`, `Account`, `Verification`.
- **`CompanyProfile` (`id = "default"`):** Single-company configuration (company name, project/building name, location, price range, configurations, amenities, brochure URL, Maps URL, `webhookApiKey`, `ownerAlertEmail`, `sipTrunkId`, WhatsApp credentials with AES-256-GCM encrypted `waToken`, `ratePerMinuteInr`). *(Legacy nullable `dodoCustomerId` column is retained untouched for schema compatibility and unused at runtime.)*
- **`Lead`:** Captured enquiries (`@unique externalLeadId` prevents duplicate calls on Meta/Google webhook retries), `source` (`meta_lead_ad | google_ads | website | demo | manual`), extracted qualification fields (`bhk`, `budget`, `purpose`, `visitSlot`), status (`NEW | QUALIFIED | VISIT_BOOKED | NOT_INTERESTED`), `score` (`0–100`), `heat` (`HOT | WARM | COLD`), and `brochureSent`. Indexed by `(heat, score DESC)` and `(status, createdAt DESC)`.
- **`Call`:** Completed voice sessions (`@unique roomName`), `direction` (`WEB_DEMO | OUTBOUND_SIP | INBOUND_SIP`), `durationSec`, `billedMinutes`, `summary`, JSON `transcript`, and optional `recordingEgressId` / `recordingUrl` (LiveKit Egress → R2/S3). Indexed by `(createdAt DESC)`.
- **`ScheduledCall`:** After-hours & retry call queue linked to `Lead` (`onDelete: Cascade`), `reason` (`AFTER_HOURS | NO_ANSWER | BUSY | MANUAL_RETRY`), `status` (`PENDING | PROCESSING | COMPLETED | FAILED | CANCELLED`), `attempts`, `maxAttempts`, `scheduledFor`, `lastError`, and `roomName`. Indexed by `(status, scheduledFor)` and `(leadId)`.
- **`UsageRecord`:** One-to-one **local call usage & cost log** per `Call` (`@unique callId`, `minutes`, `amountInr`). *(Unique `dodoEventId` column is populated as `call_<roomName>` for idempotent upserts; no external payment gateway is called.)*
