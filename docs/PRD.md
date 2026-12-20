# Product Requirements Document (Orbit AI)

Simple single-company **Hinglish Real Estate Voice AI Agent** that calls fresh Meta Lead Ads and website enquiries within 30 seconds, qualifies buyer intent, identifies **Hot Leads / Best Lead**, sends WhatsApp brochures, and tracks per-minute usage via **Dodo Payments**.

## Scope (v1 — Single Repo)

- **Authentication & Email:** Better Auth (Google, GitHub, Email/Password) + Resend (password reset, welcome email, hot-lead alerts).
- **Live Voice Demo (`/demo`):** Browser WebRTC call powered by LiveKit Cloud Free + Sarvam `saaras:v3` (`codemix`) + `bulbul:v3` with live lead extraction & transcript.
- **Lead Webhook & Dialer:** Meta Lead Ad webhook (`x-api-key` or `X-Hub-Signature-256`) with `externalLeadId` deduplication and strict TRAI `09:00–20:45 IST` / 7-day enquiry guards.
- **Hot Lead Scoring:** Deterministic `0–100` score classifying `HOT` / `WARM` / `COLD` and highlighting the Best Lead on the owner dashboard.
- **Owner Dashboard (`/dashboard`):** Total calls, AI calls, hot leads, site visits booked, call summaries, transcript viewer, editable company/building data (`/dashboard/property`), and Dodo per-minute billing (`/dashboard/billing`).
