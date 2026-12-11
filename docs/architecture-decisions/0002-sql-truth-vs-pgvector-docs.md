# ADR 0002: Authoritative Structured SQL for Property Facts vs pgvector for Brochures

- **Status:** Accepted
- **Context:** Vector similarity search can return outdated chunks or hallucinate numeric prices, availability statuses, and unit configurations.
- **Decision:** PostgreSQL structured columns (`price_inr`, `availability_status`, `bhk`, `last_verified_at`) are the sole source of truth for property availability and pricing (`packages/property-retrieval`). `pgvector` is restricted to descriptive brochures and approved FAQs treated as untrusted reference text.
- **Consequences:** Eliminates semantic-search drift on prices/status and enforces explicit staleness warnings when `last_verified_at` exceeds the configured threshold.
