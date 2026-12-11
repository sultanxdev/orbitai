# ADR 0001: LiveKit Cloud for Phase 0 Demo vs Dedicated VM for Paid Customers

- **Status:** Accepted
- **Context:** Self-hosting LiveKit Server + LiveKit SIP before validating the real-estate workflow adds operational overhead without proving product demand. Conversely, paying clients require runtime isolation and predictable per-tenant capacity.
- **Decision:** Use LiveKit Cloud for Phase 0 demos and real SIP testing, while keeping a clean adapter boundary so paying customers run on one dedicated VM per customer (`8 vCPU / 16 GB RAM` baseline) managed by the shared control plane.
- **Consequences:** Faster Phase 0 validation with zero premature Kubernetes complexity; paid deployments require documented non-HA backup/fallback terms.
