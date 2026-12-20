# Database Design

Defined in [prisma/schema.prisma](../prisma/schema.prisma) using Prisma 6 + Neon PostgreSQL (`@prisma/adapter-neon`).

## Models

- **Better Auth:** `User`, `Session`, `Account`, `Verification`.
- **`CompanyProfile` (`id = "default"`):** Single-company configuration (company name, project/building name, location, price range, configurations, amenities, brochure URL, Maps URL, `webhookApiKey`, `ownerAlertEmail`, `sipTrunkId`, WhatsApp credentials, `dodoCustomerId`, `ratePerMinuteInr`).
- **`Lead`:** Captured enquiries (`@unique externalLeadId` prevents duplicate calls on webhook retries), extracted qualification fields (`bhk`, `budget`, `purpose`, `visitSlot`), status (`NEW | QUALIFIED | VISIT_BOOKED | NOT_INTERESTED`), `score` (`0–100`), `heat` (`HOT | WARM | COLD`), and `brochureSent`.
- **`Call`:** Completed voice sessions (`@unique roomName`), `direction` (`WEB_DEMO | OUTBOUND_SIP | INBOUND_SIP`), `durationSec`, `billedMinutes`, `summary`, and JSON `transcript`.
- **`UsageRecord`:** One-to-one metered billing ledger per `Call` (`@unique callId`, `@unique dodoEventId`, `minutes`, `amountInr`, `reportedToDodo`).
