# Threat Model

## Key Assets & Trust Boundaries

1. **Tenant Inventory, Leads & Call Records:** Isolated by server-derived `tenant_id` (`assertTenantAccess`, `TenantToolGateway`). Model tool arguments cannot supply or override `tenant_id`.
2. **Provider Secrets & Caller PII:** Never logged (`redactLogPayload` masks phone numbers, tokens, secrets) and never injected into LLM prompts or client bundles.
3. **Workflow Configuration:** `validateWorkflowDefinition` allows only bounded node types (`message`, `collect`, `condition`, `tool`, `handoff`, `end`) and rejects code-like strings (`eval(`, `new Function`, `process.`, `require(`, `import(`).
4. **Webhook Endpoints:** Protected via HMAC-SHA256 verification against raw body, 5-minute timestamp replay window, and `(tenant_id, event_id)` deduplication.
5. **Property Facts & Brochures:** Exact prices/availability come from structured SQL only; descriptive brochures are untrusted reference data.
