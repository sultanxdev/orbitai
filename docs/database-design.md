# Database Design

Defined in [packages/database/src/schema.ts](../packages/database/src/schema.ts) using Drizzle ORM for PostgreSQL.

## Core Entities & Constraints

- **Tenancy:** Every customer-owned table (`deployments`, `phone_numbers`, `workflow_versions`, `properties`, `leads`, `appointments`, `call_sessions`, `integration_jobs`) includes a `tenant_id` foreign key referencing `tenants.id`.
- **DID Routing:** `phone_numbers.e164_number` is globally unique (`phone_numbers_e164_uidx`).
- **Lead Idempotency:** `(tenant_id, idempotency_key)` is unique on `leads` (`leads_tenant_idem_uidx`).
- **Double-Booking Prevention:**
  - `(tenant_id, property_id, slot_start_iso)` is unique on `appointments` (`appointments_tenant_prop_slot_uidx`).
  - `(tenant_id, idempotency_key)` is unique on `appointments` (`appointments_tenant_idem_uidx`).
- **Source-of-Truth Rule:** Structured PostgreSQL columns (`price_inr`, `availability_status`, `last_verified_at`) are authoritative for facts; `pgvector` is reserved for descriptive brochures/FAQs only.
