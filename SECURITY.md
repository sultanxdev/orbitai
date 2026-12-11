# Security Policy

## Reporting a Vulnerability

If you discover a security issue (such as cross-tenant data exposure, secret leakage, webhook signature bypass, or prompt-injection escalation), please do **not** open a public GitHub issue.

Report privately to:

- Email: `sultancodess@gmail.com`

Include reproduction steps, affected component/route, and potential impact. We will acknowledge receipt and investigate before public disclosure.

## Security Design Principles

- Server-derived `tenant_id` scoping across all API, tool, database, and outbox operations.
- Structured logs redact phone numbers, API keys, tokens, and webhook secrets.
- Workflow JSON configurations prohibit arbitrary code execution.
- Webhook handlers verify HMAC signatures and timestamps against raw request bodies.
