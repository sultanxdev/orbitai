# Call Lifecycle

1. **Trigger:** Either a prospect clicks **Start Live Call** on `/demo` (calls `POST /api/demo-token`) or a Meta Lead Ad / web form submits to `POST /api/webhooks/meta`.
2. **Guard Checks (Outbound SIP):** Validates `x-api-key` or Meta HMAC signature, deduplicates `externalLeadId`, checks `09:00–20:45 IST` calling window, and verifies enquiry age `<= 7 days`.
3. **Active Call (`src/agent/index.ts`):** Agent delivers greeting + company name + recording disclosure first, asks BHK / budget & purpose / site visit slot in Hinglish, and runs under a hard **180-second timer**.
4. **In-Call Tools (`src/agent/tools.ts`):**
   - `save_lead` → persists buyer data + computes `score` (`0–100`) and `heat` (`HOT | WARM | COLD`).
   - `send_brochure` → sends WhatsApp PDF brochure + Google Maps pin via Meta Cloud API.
   - `end_call` → marks `NOT_INTERESTED` immediately on opt-out and closes the room cleanly.
5. **Post-Call Shutdown:** Computes `billedMinutes` (30-second pulses), saves `Call` + transcript + summary, logs `UsageRecord`, sends usage event to **Dodo Payments**, and fires a **Resend** alert email if `heat === "HOT"`.
