# Product Requirements Document (Orbit AI)

Custom single-company **Hinglish Real Estate Voice AI Calling Agent** that receives Meta Ads, Google Ads, and website enquiry forms, saves each lead to PostgreSQL, automatically calls the buyer within ~30 seconds, qualifies intent (`HOT | WARM | COLD`), sends WhatsApp brochures, and tracks internal usage/costs locally (no payment gateway).

> **Positioning:** Built for **one** real estate business/client today (and as a portfolio/resume showcase), not a multi-tenant SaaS. Expand to multi-tenant billing only if scaling to 10–15+ clients.

## Scope (v1 — Single Repo)

- **Authentication & Email:** Better Auth (Email/Password + optional Google/GitHub OAuth) + Resend (password reset, welcome email, `HOT` lead alerts).
- **Live Voice Demo (`/demo`):** Browser WebRTC call on LiveKit Cloud (testing) with Sarvam `saaras:v3` (`codemix`) + `bulbul:v3` and live transcript/lead extraction.
- **Unified Lead Webhook & Dialer (`/api/webhooks/leads` & `/api/webhooks/meta`):** Accepts Meta Lead Ads, Google Ads Lead Form Extension webhooks (`user_column_data` + `google_key`), and website forms. Saves to PostgreSQL first, enforces TRAI `09:00–20:45 IST` / 7-day / opt-out guards, dials immediately inside IST hours (~30s target), or auto-queues for next `09:00 IST`.
- **Hybrid LiveKit Infra:** LiveKit Cloud for testing; self-hosted LiveKit on VPS for production conversations (swap `LIVEKIT_URL` only).
- **Hot Lead Scoring:** Deterministic `0–100` score (`HOT | WARM | COLD`) highlighting the Best Lead on `/dashboard`.
- **Owner Dashboard (`/dashboard`):** KPI analytics, conversion funnel, leads CRUD/search/CSV/transcripts/audio playback, editable property facts (`/dashboard/property`), and local **Usage & Costs** tracker (`/dashboard/billing` — no Dodo/payment gateway).
