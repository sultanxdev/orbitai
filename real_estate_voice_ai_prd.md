---
title: "OrbitAI — Managed Real Estate Voice AI Agent"
subtitle: "Product Requirements Document"
author: "Product & Engineering"
version: "1.0-draft"
date: "11 December 2026"
status: "Draft for implementation planning and pilot validation"
---

# OrbitAI — Managed Real Estate Voice AI Agent — Product Requirements Document

## Document control

| Field | Value |
|---|---|
| Product name | OrbitAI (Managed Real Estate Voice AI Agent) |
| Document | Product Requirements Document (PRD) |
| Version | 1.0-draft |
| Date | 11 December 2026 |
| Initial market | India |
| Initial vertical | Residential real estate |
| Initial call direction | Inbound telephone calls |
| Delivery model | Done-for-you setup, configuration, deployment and ongoing management |
| Demo infrastructure | LiveKit Cloud + Sarvam model APIs |
| Paying-customer infrastructure | One dedicated, self-hosted voice runtime per customer |
| Product owner | Founder / Product Owner |
| Primary audience | Product, engineering, implementation, operations and pilot customers |

> **Status note:** This PRD combines the existing Real Estate Voice AI HLD and edge-case notes with the later decisions about India-first delivery, LiveKit Cloud for the demo, dedicated self-hosted customer deployments, the preferred stack and initial commercial packaging. Provider pricing and hardware capacity are planning estimates, not contractual guarantees. Validate them with real calls and supplier quotations before signing customer SLAs.

---

# 1. Executive summary

The product is a **managed AI receptionist for real-estate businesses**. It answers incoming calls, understands what a buyer or renter needs, searches the business's verified property inventory, captures and qualifies the enquiry, books a site visit when possible, and transfers or creates a callback for a human when required.

The product is sold as a managed business outcome, not as a self-service voice API. The service provider handles discovery, workflow configuration, property-data integration, voice setup, deployment, testing, monitoring and ongoing optimization. The customer uses the deployed agent and a limited business dashboard; the customer does not need to operate LiveKit, configure model APIs or manage servers.

The first release is deliberately limited to **one real-estate workflow**. The codebase should have reusable provider adapters, tenant-aware data boundaries and a small configuration-driven workflow runtime, but a general multi-industry platform, open workflow builder or agent marketplace is not a launch requirement.

## 1.1 Product outcome

The product's primary outcome is not call duration or number of AI conversations. It is:

> **Convert eligible incoming property enquiries into accurate, actionable leads and confirmed next steps without inventing property information or losing customer requests.**

## 1.2 Core capabilities

1. Answer inbound business calls.
2. Handle natural conversation, pauses and interruptions.
3. Understand buying/renting intent and collect property requirements.
4. Search real, tenant-specific property inventory.
5. Explain only verified property facts.
6. Capture and qualify leads.
7. Check site-visit availability and book appointments safely.
8. Transfer to a human or create a callback task.
9. Save call outcomes, transcripts/summaries and business actions.
10. Provide the business with a dashboard and managed operations.

## 1.3 Delivery architecture decision

- **Demo and validation:** Use LiveKit Cloud for media/SIP/agent deployment where practical. Use Sarvam APIs directly for speech and language models. Connect a supported Indian telephony/SIP provider for real inbound phone tests.
- **Paid production customers:** Give each customer a dedicated voice-runtime deployment on its own machine. The shared control plane manages accounts, subscriptions, customer access, configuration and deployment operations.
- **No premature infrastructure expansion:** Do not self-host LiveKit for the demo, build a Kubernetes platform, or provision a dedicated server for a prospect who has not signed.

---

# 2. Product vision and strategy

## 2.1 Vision

Help real-estate businesses respond to every eligible enquiry, give callers reliable property information and move serious prospects to a useful next step, even when human agents are busy or unavailable.

## 2.2 Problem statement

Real-estate businesses lose opportunities because:

- Calls arrive after hours or while staff are occupied.
- Sales staff repeatedly answer the same questions about locations, budgets, layouts, availability and amenities.
- Enquiries are captured inconsistently or not captured at all.
- Staff do not have a complete view of caller requirements when following up.
- Site visits are not scheduled quickly, or the same slot is promised to more than one customer.
- Call details are lost between reception, sales agents and CRM systems.
- External CRM or calendar failures leave the business with inconsistent records.

The AI agent must reduce these gaps while remaining accurate, transparent and able to hand off to a person.

## 2.3 Target customer profile (ICP)

**Initial ideal customers:**

- Residential real-estate brokerages and agencies.
- Property developers/builders with inbound enquiry numbers.
- Teams receiving recurring calls about active property inventory.
- Businesses with a defined sales team or site-visit process.

**Good pilot fit:**

- Has a real property inventory source (spreadsheet, CRM, database or API).
- Can nominate a person responsible for data freshness.
- Has a phone number that can be connected through a supported SIP/telephony route.
- Has an agreed process for appointment availability and human handoff.
- Receives enough calls for missed-call recovery or faster qualification to have measurable value.

**Poor pilot fit:**

- Cannot provide reliable property data.
- Expects the AI to guarantee sales or replace all sales staff.
- Wants the agent to give legal, loan, investment or property-valuation advice.
- Requires unsupported telephony or CRM systems without budget for integration work.
- Has no human fallback for complex or urgent enquiries.

## 2.4 Positioning

**Positioning statement:** A managed, India-ready AI receptionist for real-estate businesses that answers inbound calls, finds matching properties, qualifies enquiries and books site visits—configured and operated for the business.

The product should differentiate through:

- Real-estate workflows rather than generic voice-chat demos.
- Hindi/Hinglish/English support where validated for the chosen provider/model combination.
- Verified inventory lookups and structured lead capture.
- Site-visit scheduling and human handoff.
- Dedicated deployment option and done-for-you implementation.
- Operational ownership: monitoring, failure review, cost visibility and workflow improvements.

Do not claim better latency, accuracy or reliability than Retell, Vapi or other voice platforms without benchmark evidence. The commercial differentiator is the integrated business outcome and managed service.

---

# 3. Goals, non-goals and product principles

## 3.1 Product goals

- Deliver a complete inbound real-estate enquiry workflow.
- Prove the experience with real telephone calls and real property data.
- Prevent false statements about property price, status, location and availability.
- Capture enough caller information to support useful human follow-up.
- Book site visits without double-booking.
- Provide reliable human fallback.
- Give clients visibility into calls, leads, appointments and usage.
- Make each paid customer deployment repeatable using shared code and configuration.
- Attribute infrastructure, model and telephony costs to each client.

## 3.2 Business goals

- Validate the first real-estate offer with a small number of paying customers.
- Establish onboarding and ongoing service delivery as a repeatable process.
- Build recurring revenue from setup fees, monthly packages and included/overage usage.
- Demonstrate measurable business results such as captured enquiries, qualified leads and site visits booked.
- Improve deployment time and gross contribution as reusable tooling matures.

## 3.3 Non-goals for the initial release

The first release is **not** intended to be:

- A general-purpose voice-agent builder.
- A no-code workflow platform comparable to n8n or Zapier.
- A multi-industry product marketed to every type of business.
- A complete CRM replacement.
- A full WhatsApp, Instagram, Messenger, email and web-chat inbox.
- An outbound cold-calling or bulk campaign platform.
- A property marketplace or public listing portal.
- A transaction, payment, loan, legal, tax or property-valuation system.
- A human-sales replacement.
- A general multi-agent orchestration engine.
- A custom SIP/WebRTC media server.
- A guarantee of uninterrupted service from one machine.

## 3.4 Product principles

1. **Workflow before prompt:** represent important business behavior as controlled workflow/state transitions, not a single unconstrained prompt.
2. **Verified facts only:** exact property facts come from the customer's authoritative inventory or an approved source.
3. **Backend owns actions:** the model can request a tool; backend services validate and execute it.
4. **Human fallback is essential:** callers must not be trapped in a failed or uncertain automation.
5. **Persist before confirming:** never tell a caller that a lead, booking, transfer or message succeeded until the backend returns a confirmed result.
6. **Tenant boundaries are mandatory:** every query, tool, file, job and credential must be correctly scoped.
7. **Voice first:** secondary messaging supports voice outcomes; it does not expand the MVP into omnichannel software.
8. **Measure customer outcomes:** lead quality and completed next steps matter more than raw call counts.
9. **Separate live and post-call processing:** CRM synchronization, analytics and enrichment must not block the active call.
10. **Configuration is bounded:** support the agreed node and connector catalog; new business capabilities may require engineering.
11. **One customer, one runtime:** paid customers receive an isolated runtime deployment; the control plane remains shared.
12. **Build only what validates the first product:** defer generalized platform features until real customer workflows require them.

---

# 4. Users, personas and permissions

| Persona | Description | Main job |
|---|---|---|
| Caller / prospect | Person calling a real-estate business | Get accurate information and a useful next step |
| Business owner | Owner, broker or developer | Capture enquiries and improve response coverage |
| Sales manager | Manages agents and lead follow-up | Review leads, call outcomes and site visits |
| Sales agent | Human employee receiving a transfer or callback | Follow up with context and convert the prospect |
| Client administrator | Manages approved business data/settings | Keep inventory, hours and team details current |
| Service operator | Internal implementation/operations user | Configure, deploy, test and monitor customer agents |
| Platform administrator | Internal technical administrator | Manage access, deployments, usage, incidents and billing operations |
| Engineer | Maintains shared runtime and adapters | Improve reliability, security and platform capabilities |

## 4.1 Client roles

### Owner / Admin
- View dashboard, calls, leads, appointments and permitted recordings/transcripts.
- Manage client team membership and roles.
- Edit approved business profile fields.
- Maintain or approve property inventory changes.
- View usage, plan and billing status.
- Request workflow changes or support.
- Cannot access other tenants or internal provider secrets.

### Manager
- View business-wide calls, leads and appointments.
- Assign leads and update follow-up status.
- Review handoff and callback outcomes.
- Cannot change billing, secrets or production workflow versions.

### Sales Agent
- View leads assigned to them.
- View the associated call summary and approved caller details.
- Update follow-up and site-visit outcomes.
- Cannot view unrelated leads or platform configuration unless explicitly granted.

### Read-only user
- View only the records and dashboard pages granted by the client admin.

## 4.2 Internal roles

### Service Operator
- Create and suspend tenants/deployments.
- Configure approved workflow versions and provider adapters.
- Connect phone numbers and integrations.
- Import and validate property inventory.
- Run simulations and test calls.
- Publish or roll back workflow versions.
- Inspect call traces, failures and usage according to access policy.

### Platform Administrator
- Manage internal users and privileged access.
- Manage deployment lifecycle, infrastructure health and platform-wide limits.
- Access billing and provider usage records.
- Perform audited support actions.

Privileged access must be least-privilege, time-bounded where practical and audit logged.

---

# 5. Product scope and release priorities

Priority definitions:
- **P0:** required before the first controlled production pilot.
- **P1:** valuable after the core workflow works; may be included for a pilot only when contractually required.
- **P2:** deferred until repeated customer demand is proven.

## 5.1 P0 — First real-estate pilot

- One real-estate business tenant.
- One inbound phone number.
- One configured agent and workflow.
- English, Hindi and/or Hinglish only where provider quality has been tested and approved.
- Real property inventory with an authoritative status/price source.
- Property search by relevant structured criteria.
- Lead capture and qualification.
- Site-visit slot lookup and booking using one agreed availability source.
- Human transfer and callback fallback.
- Call record, transcript/summary and tool-action history.
- Basic client dashboard: calls, leads, properties, appointments, usage.
- Internal operator console for client configuration and call diagnostics.
- One agreed CRM/webhook integration if required by the first pilot; otherwise local lead records remain authoritative.
- Security, consent, audit and tenant-isolation controls.
- Real call tests and documented acceptance checklist.

## 5.2 P1 — Commercial hardening

- Multiple phone numbers or branch routing for one customer.
- CSV import improvements and scheduled inventory sync.
- CRM adapters beyond the first agreed connector.
- WhatsApp property details and appointment confirmation, with customer consent and approved templates.
- Advanced analytics and lead assignment.
- Call recording controls, export and configurable retention.
- Improved knowledge base for FAQs, office details and property brochures.
- Missed-call recovery and callback queues.
- Usage alerts, monthly statements and automated Cashfree subscription/payment flows.
- Dedicated deployment provisioning automation.
- More robust failover/backup procedures.

## 5.3 P2 — Future options, not committed scope

- Outbound follow-up calls to opted-in leads.
- Multiple specialist voice agents or multi-agent sales workflows.
- Advanced property recommendations and lead scoring.
- Additional real-estate sub-verticals and additional countries.
- General visual workflow builder.
- Marketplace of agent templates.
- Full messaging inbox and campaigns.
- Payments or deposits during calls.
- Advanced attribution to closed sales.
- Shared low-cost hosting tier for small customers.

---

# 6. Core caller experience and workflow

## 6.1 Standard inbound call journey

1. Caller dials the connected real-estate business number.
2. Telephony and LiveKit resolve the called number to one customer deployment.
3. The agent starts with the client's approved greeting and required AI/recording disclosure.
4. The agent identifies the intent: buy, rent, property information, existing appointment, human request or other supported enquiry.
5. The agent asks only for fields needed by that intent.
6. The agent reads back ambiguous names, phone numbers, budgets, dates and locations before using them for important actions.
7. For property requests, the agent searches the structured inventory.
8. The agent explains up to three suitable matches, or says no exact match was found and asks whether to broaden criteria.
9. The agent asks whether the caller wants a site visit, human conversation, follow-up or no action.
10. If the caller agrees, the agent captures contact details and any mandatory qualification fields.
11. For a site visit, the agent checks authoritative calendar/availability and submits a booking request.
12. The backend confirms booking only after the transaction or external provider confirms success.
13. The agent offers a human transfer when requested, required by policy or triggered by uncertainty.
14. The call closes with a clear summary of the next step.
15. Post-call workers save the final summary, sync CRM data, send permitted notifications and update analytics.

## 6.2 Illustrative conversation

**Caller:** “I am looking for a 3 BHK apartment in Gurgaon under ₹1.2 crore.”

**Agent:** “I can help. Do you have a preferred area in Gurgaon?”

**Caller:** “Sohna Road. Ready to move.”

**Agent:** “I will check the current inventory for a 3 BHK on Sohna Road up to ₹1.2 crore, ready to move.”

The agent then calls the property-search tool. It may speak only the results returned by the approved inventory source. If the source lacks availability or price information, it must say that the team needs to confirm those details.

## 6.3 Supported MVP intents

- Property search / recommendation based on caller-stated criteria.
- Property details and availability questions.
- Buying or renting enquiry.
- Lead capture and qualification.
- Site-visit booking.
- Existing appointment lookup (only if caller verification and data access are configured).
- Human transfer request.
- Callback request.
- Basic office/business information from approved knowledge.

Unsupported or ambiguous intents must be clarified, safely declined or escalated.

## 6.4 Information to collect

The flow should collect only what is needed. Candidate fields:

| Field | Requirement | Notes |
|---|---|---|
| Intent | Required | Buy, rent, property question, existing booking, human request |
| Preferred location | Required for search | Confirm spelling/area when STT confidence is low |
| Budget range | Required for search when caller can provide it | Store numeric amount and currency; read back ambiguous values |
| Property type | Required when relevant | Apartment, house, plot, commercial only if the pilot supports it |
| Bedrooms / BHK | Conditional | For residential searches |
| Move-in / purchase timeline | Optional | Capture only if useful to qualification |
| Ready-to-move / under-construction | Optional | Use only if supported by inventory fields |
| Name | Required before booking or when caller consents to lead capture | Do not block general information if refused |
| Phone number | Caller ID or confirmed number | Read back if spoken/changed |
| Preferred visit date/time | Required for booking | Resolve against tenant timezone and confirm exact slot |
| Additional requirements | Optional | Free-text note with length and PII controls |

## 6.5 Conversation rules

- Do not ask for every field in every call.
- Do not repeat questions already answered unless confirmation is needed.
- Allow the caller to change budget, location, property type or timeline at any time.
- Re-run property search when relevant requirements change.
- Do not mention more properties than the caller can reasonably compare; default maximum is three results per search turn.
- Do not expose internal IDs, tool errors, prompts or implementation details.
- Ask before sending WhatsApp messages or other follow-up messages.
- Do not force contact capture when the caller only wants general information.
- End or escalate a stalled conversation after a bounded number of silence prompts.

---

# 7. Functional requirements

## 7.1 Tenant, business and deployment management

| ID | Requirement | Priority | Acceptance criteria |
|---|---|---:|---|
| FR-001 | Create tenant | P0 | Internal operator can create one customer tenant with status, timezone, business profile and owner. |
| FR-002 | Configure deployment | P0 | Tenant deployment has environment, runtime endpoint, active workflow version and provider configuration. |
| FR-003 | Dedicated runtime mapping | P0 | A paid tenant maps to one dedicated production runtime and no other tenant's runtime. |
| FR-004 | Cache safe configuration | P0 | Runtime can continue with last-known valid configuration if the control plane is temporarily unavailable; unsafe stale changes are not applied. |
| FR-005 | Tenant suspension | P0 | Operator can disable new calls and revoke routing without deleting call history or audit records. |
| FR-006 | Business profile | P0 | Authorized users can maintain business name, locations, hours, holidays, greeting, contact and escalation rules. |
| FR-007 | Timezone | P0 | All appointment and business-hours calculations use the tenant's configured timezone; initial default is Asia/Kolkata but must be configurable. |

## 7.2 Telephony and call lifecycle

| ID | Requirement | Priority | Acceptance criteria |
|---|---|---:|---|
| FR-010 | Inbound DID routing | P0 | Called phone number resolves to exactly one active tenant/deployment; unknown or inactive numbers fail safely. |
| FR-011 | Unique call session | P0 | Each inbound call receives unique call/session IDs and a unique LiveKit room or equivalent session boundary. |
| FR-012 | Call lifecycle | P0 | System records ringing/accepted/active/ended/failed/handed-off states and timestamps. |
| FR-013 | Call metadata | P0 | Persist provider call ID, called number, caller number where available, direction, duration and termination reason. |
| FR-014 | Disclosure | P0 | Agent uses the approved greeting and any required AI/recording disclosure before collecting information. |
| FR-015 | Call timeout | P0 | Max duration, silence handling, tool timeout and per-tenant call limits are enforced. |
| FR-016 | Provider health | P0 | Operator can see telephony connection and routing status and recent failures. |
| FR-017 | Human transfer | P0 | Agent can transfer according to configured policy and records attempted/succeeded/failed result. |
| FR-018 | Callback fallback | P0 | If transfer fails or no staff is available, the system can create a callback task with owner, deadline and context. |

## 7.3 Voice interaction and AI behavior

| ID | Requirement | Priority | Acceptance criteria |
|---|---|---:|---|
| FR-020 | Real-time audio | P0 | Agent can receive caller audio and return generated speech during the live call. |
| FR-021 | Speech recognition | P0 | Recognized speech is available to the conversation controller with timestamps/metadata where supported. |
| FR-022 | Speech generation | P0 | Agent responses are synthesized using an approved configured voice. |
| FR-023 | Turn detection | P0 | Agent avoids responding to normal pauses and detects end-of-turn behavior. |
| FR-024 | Barge-in | P0 | Caller can interrupt; unnecessary generated audio is cancelled or stopped. |
| FR-025 | Noise/uncertainty | P0 | Low-confidence values are clarified; uncertain data cannot trigger sensitive actions without confirmation. |
| FR-026 | Language configuration | P0 | Configured languages are explicit per deployment; unsupported language requests trigger a polite fallback or handoff. |
| FR-027 | State tracking | P0 | Runtime tracks intent, collected fields, missing fields, current property, booking state, handoff state and tool budget. |
| FR-028 | Bounded reasoning | P0 | Max tool calls, workflow steps, prompt/context size, duration and cost limits are enforced. |
| FR-029 | Honest responses | P0 | Agent cannot state a tool action succeeded unless the backend returns a confirmed success result. |
| FR-030 | Safe failure | P0 | If models fail, agent uses configured fallback or human/callback path; it does not fabricate results. |

## 7.4 Property inventory and search

| ID | Requirement | Priority | Acceptance criteria |
|---|---|---:|---|
| FR-040 | Property CRUD | P0 | Authorized user/operator can create, update, deactivate and archive properties. |
| FR-041 | CSV import | P0 | Operator can import an agreed CSV template, preview validation errors and apply valid rows. |
| FR-042 | Property schema | P0 | Store property ID, title, type, sale/rent status, location, price, currency, bedrooms, area, readiness/status, availability and updated timestamps. |
| FR-043 | Structured search | P0 | Agent can search only tenant-scoped inventory with validated filters for budget, location, type, BHK and status. |
| FR-044 | Exact fact grounding | P0 | Price, property status, address, availability and numeric features come from structured records, not LLM-generated guesses. |
| FR-045 | Freshness metadata | P0 | Property records include last-updated/last-verified timestamp and source. |
| FR-046 | Stale inventory handling | P0 | Stale, incomplete or conflicting data is flagged; agent says confirmation is required instead of asserting it as current. |
| FR-047 | Search explanation | P0 | Agent can explain why a listing matched using returned fields only. |
| FR-048 | No-result handling | P0 | When no exact result exists, agent explains and asks whether the caller wants to broaden criteria. |
| FR-049 | Property documents | P1 | Approved brochure/FAQ documents can be ingested and retrieved for descriptive questions. |
| FR-050 | Document security | P1 | Retrieved content is treated as untrusted reference data and cannot override system policy or tool authorization. |

**Source-of-truth rule:** PostgreSQL structured data is authoritative for property facts. pgvector is reserved for descriptions, brochures and approved FAQs. Vector similarity must not be used as the authority for price, property status or current availability.

## 7.5 Lead capture and qualification

| ID | Requirement | Priority | Acceptance criteria |
|---|---|---:|---|
| FR-060 | Create lead | P0 | Agent can create a lead with tenant ID, call ID, intent, contact and confirmed requirements. |
| FR-061 | Update lead | P0 | Existing lead may be updated only after deterministic match rules and authorization; new enquiries remain distinct where needed. |
| FR-062 | Qualification fields | P0 | Qualification criteria are configured and produce structured fields/reasons, not an unexplained model score. |
| FR-063 | Duplicate detection | P0 | System detects possible matches but does not automatically merge separate enquiries based only on phone number. |
| FR-064 | Consent-aware capture | P0 | Caller may refuse nonessential contact details; informational assistance continues where possible. |
| FR-065 | Lead status | P0 | Lead statuses include new, qualified, unqualified, assigned, contacted, visit-booked, closed and archived (final list configurable). |
| FR-066 | Lead assignment | P1 | Manager/operator can assign leads to sales agents with audit history. |
| FR-067 | Follow-up task | P0 | If action is required, create a durable callback/follow-up task with due date and status. |

## 7.6 Site-visit availability and booking

| ID | Requirement | Priority | Acceptance criteria |
|---|---|---:|---|
| FR-070 | Availability source | P0 | One agreed authoritative calendar/booking source is configured per pilot. |
| FR-071 | Availability lookup | P0 | Agent offers only slots returned as available for the correct tenant, property and agent/resource. |
| FR-072 | Timezone normalization | P0 | Relative dates such as “tomorrow morning” are resolved in tenant timezone and read back as an exact date/time. |
| FR-073 | Booking transaction | P0 | Booking is persisted with a transaction/unique constraint or provider idempotency mechanism that prevents double-booking. |
| FR-074 | Idempotent booking | P0 | A retry with the same idempotency key cannot create a second booking. |
| FR-075 | Ambiguous booking outcome | P0 | If timeout occurs after possible commit, system reconciles booking state before retrying or confirming. |
| FR-076 | Confirmation | P0 | Agent confirms only after booking service returns a final confirmed state. |
| FR-077 | Reschedule/cancel | P1 | Reschedule and cancellation recheck current booking state and availability. |
| FR-078 | Booking notifications | P1 | Approved confirmation/reminder can be sent through configured channels after consent and successful booking. |

## 7.7 Human handoff

| ID | Requirement | Priority | Acceptance criteria |
|---|---|---:|---|
| FR-080 | Handoff triggers | P0 | Caller request, low confidence, unsupported query, complaint, urgent issue or configured business rule can trigger handoff. |
| FR-081 | Warm transfer | P0 | Where supported by provider, agent can transfer with a short context summary or warm handoff behavior. |
| FR-082 | Transfer status | P0 | Transfer result is recorded as initiated, connected, failed, timeout or cancelled. |
| FR-083 | Fallback | P0 | Failed/no-answer transfer results in callback task or approved alternate number; agent must not claim a completed transfer. |
| FR-084 | Context handoff | P0 | Human receives caller intent, requirements, property IDs discussed, lead ID and reason for handoff. |

## 7.8 Call records and client dashboard

| ID | Requirement | Priority | Acceptance criteria |
|---|---|---:|---|
| FR-090 | Call list | P0 | Client users can filter calls by date, status, caller, lead and outcome within their tenant permissions. |
| FR-091 | Call detail | P0 | Authorized users can see call timeline, summary, transcript and tool outcomes permitted by policy. |
| FR-092 | Recording controls | P0 | Recording is configurable and disabled unless customer policy/required consent is approved. |
| FR-093 | Lead dashboard | P0 | Users can view lead details, requirements, status, assignment and associated call. |
| FR-094 | Appointment dashboard | P0 | Users can view confirmed/cancelled/rescheduled appointments and booking source. |
| FR-095 | Inventory dashboard | P0 | User can view and maintain properties within role permissions. |
| FR-096 | Usage dashboard | P0 | Admin can see included minutes, used minutes, estimated overage, concurrency and recent provider costs. |
| FR-097 | Operator console | P0 | Internal operator can inspect tenant runtime status, call failures, tool latency, integration status and deployment version. |
| FR-098 | Client workflow editing | P2 | No unrestricted self-service workflow editor in the first release; client requests changes through service process. |

## 7.9 Integrations, messaging and post-call processing

| ID | Requirement | Priority | Acceptance criteria |
|---|---|---:|---|
| FR-100 | Local durable record | P0 | Lead and appointment are written to the platform database before the system reports success. |
| FR-101 | CRM adapter | P1 / pilot-specific | One agreed CRM or webhook integration can receive lead and activity data; the pilot contract defines fields and scope. |
| FR-102 | Outbox | P0 | CRM and notification jobs are persisted through an outbox or equivalent durable mechanism. |
| FR-103 | Retry policy | P0 | Retryable failures use bounded exponential backoff; terminal/configuration errors are surfaced for operator action. |
| FR-104 | Duplicate webhook handling | P0 | Repeated provider events are deduplicated using event ID/idempotency key. |
| FR-105 | WhatsApp follow-up | P1 | Send property/appointment information only after caller consent and approval of the template/content. |
| FR-106 | Post-call summary | P0 | Call summary, disposition and extracted structured fields are persisted asynchronously after the call. |
| FR-107 | Notification | P1 | Email/WhatsApp alerts may be sent to designated staff for leads, failed handoffs or integration failures. |

## 7.10 Workflow and agent configuration

| ID | Requirement | Priority | Acceptance criteria |
|---|---|---:|---|
| FR-110 | Agent profile | P0 | Operator can configure approved greeting, voice, language, business identity, allowed intents and limits. |
| FR-111 | Workflow configuration | P0 | Real-estate workflow is stored as validated, versioned configuration and not only as hidden prompt text. |
| FR-112 | Supported node types | P0 | Initial runtime supports a bounded set such as message, collect, condition, tool, handoff and end. |
| FR-113 | No arbitrary code | P0 | Workflow definitions cannot execute arbitrary JavaScript, shell commands or untrusted expressions. |
| FR-114 | Workflow validation | P0 | Invalid nodes, missing edges, unavailable tools, invalid schemas and unsafe permissions prevent publication. |
| FR-115 | Immutable published version | P0 | Every call pins an immutable workflow version; changes affect new calls only. |
| FR-116 | Rollback | P0 | Operator can restore a prior validated version for new calls. |
| FR-117 | Simulation | P0 | Operator can run scripted/text simulations and real staging phone calls before publishing. |

## 7.11 Billing and usage

| ID | Requirement | Priority | Acceptance criteria |
|---|---|---:|---|
| FR-120 | Plan assignment | P0 | Each paying tenant has a plan, included minutes, overage rate, billing cycle and status. |
| FR-121 | Usage record | P0 | Usage is recorded per call and per tenant with seconds/minutes, provider cost estimate and rating source. |
| FR-122 | Usage aggregation | P0 | Monthly included and overage usage can be reconciled with telephony and model provider records. |
| FR-123 | Usage alerts | P1 | Alerts are sent at configured thresholds, such as 80% and 100% of included minutes. |
| FR-124 | Billing | P1 | Cashfree payment/subscription flows can collect the setup fee and recurring plan amount. |
| FR-125 | Webhook verification | P0 when payments enabled | Cashfree webhook signature is verified against the raw request body and event processing is idempotent. |
| FR-126 | Suspension rules | P1 | Past-due or exhausted usage follows an agreed grace, overage or suspension policy; emergency human routing remains configurable. |

---

# 8. Conversation policy and business rules

## 8.1 Identity and disclosure

- Identify the business using the client-approved name.
- Use an approved AI disclosure and recording disclosure where required by the applicable policy/market.
- Do not impersonate a human employee.
- Do not claim to be a licensed broker, lawyer, financial adviser or property expert.
- Do not request sensitive information unrelated to the enquiry.

## 8.2 Property truth policy

- Exact property facts must be returned by the inventory service.
- Never invent price, availability, floor, area, address, amenities, legal status, possession date or builder claims.
- If a field is absent, say it is not available in the current records and offer human follow-up.
- If the property is marked sold, reserved, inactive or stale, do not present it as currently available.
- Use `last_verified_at` and the source system to determine whether data may be stated as current.
- When two sources conflict, apply the configured authority order; otherwise escalate.
- Do not promise a price hold, discount or booking amount unless a permitted backend tool confirms it.

## 8.3 Qualification policy

- Qualification criteria must be supplied and approved by the business.
- Use relevant commercial fields such as budget, property type, location, timing and stated requirements.
- Do not score or filter customers based on protected personal characteristics or sensitive traits.
- Do not infer ability to pay or personal status from accent, name, caste, religion, gender or other sensitive attributes.
- Do not silently discard a caller because they do not meet a preferred profile; use transparent business-defined outcomes.

## 8.4 Booking policy

- The calendar/availability tool is authoritative.
- Read back the property, date, time and contact number before booking.
- Persist a booking idempotency key.
- Confirm only after the final booking status is returned.
- If the customer disconnects while booking, reconcile status in the background before any follow-up confirmation.
- If no slot is available, offer alternatives or a human callback; do not invent an appointment.

## 8.5 Human escalation policy

Handoff is required when:

- The caller asks for a person.
- The caller has a complaint or sensitive issue.
- The request requires unsupported financial, legal, valuation or negotiation advice.
- Data is missing, stale or contradictory and a reliable answer cannot be provided.
- A tool repeatedly fails or the agent cannot resolve uncertainty.
- The business's approved rules require a human.

---

# 9. Technical architecture and implementation constraints

## 9.1 Architecture overview

The production product has two distinct areas:

1. **Shared control plane:** customer accounts, dashboard, authentication, billing, tenant/deployment registry, approved configuration publishing, service operations and usage aggregation.
2. **Dedicated customer runtime:** one isolated deployment per paying customer containing the customer's real-time voice/media services and business operations required to answer calls.

This is not a fully distributed microservice platform. Start with a modular monolith for the control plane, a separate LiveKit voice runtime and small background workers. Split further only when the operational need is demonstrated.

## 9.2 High-level architecture

```mermaid
flowchart TB
    Caller[Caller / PSTN] --> Carrier[Indian SIP / Telephony Provider]
    Carrier --> LK[Dedicated LiveKit SIP + Server]
    LK --> Agent[LiveKit Agents JS Worker]
    Agent --> Model[Speech + LLM Providers]
    Agent --> Tools[Real Estate Tool Gateway]
    Tools --> DB[(Customer PostgreSQL)]
    Tools --> Calendar[Calendar / Availability]
    Tools --> CRM[CRM / Webhook]
    Agent --> Queue[Redis + BullMQ / Outbox]
    Queue --> Jobs[Post-call Workers]
    Jobs --> DB
    Jobs --> R2[(Private Cloudflare R2)]
    Jobs --> CP[Shared Control Plane]
    Dashboard[Client Dashboard] --> CP
    CP --> Auth[Better Auth]
    CP --> Billing[Cashfree]
    CP --> Email[Resend]
    CP --> Registry[(Control-plane PostgreSQL)]
    CP --> Deploy[Deployment Manager]
    Deploy --> Runtime[Dedicated Customer Runtime]
```

## 9.3 Demo deployment

**Purpose:** validate caller experience, property accuracy, business workflow and model/telephony integration before taking on infrastructure operations.

- Use LiveKit Cloud for the realtime media/agent deployment where practical.
- Use a real SIP provider and approved Indian phone number route for actual inbound calls.
- Use Sarvam model APIs through adapters.
- Use a development tenant and a small but representative real-estate dataset.
- Use test CRM/calendar adapters or one real pilot integration if an actual client is participating.
- Capture stage-level latency, model usage and provider errors from the first test call.
- Do not claim production readiness from a web demo or simulated browser microphone test alone.

## 9.4 Paid customer deployment

**Purpose:** give each paying client isolated voice infrastructure and a managed operational environment.

Per-customer runtime target:

- One dedicated VM per customer.
- Initial planning size: 8 vCPU, 16 GB RAM, 100–200 GB NVMe, stable public IPv4, suitable sustained network throughput.
- LiveKit Server and LiveKit SIP service.
- LiveKit Agents JS voice worker.
- Customer-scoped Express/tool API or an isolated business module.
- PostgreSQL for durable client business records where the dedicated architecture requires it.
- Redis for ephemeral coordination and BullMQ jobs.
- Monitoring, log shipping, health checks and deployment agent.
- Encrypted backup to a separate storage location; do not rely on the VM's local disk as the only copy.

The shared control plane remains centrally operated. It stores tenant registry, user authentication, subscriptions, deployment metadata and aggregated usage, not all client business secrets. The exact split of customer data between the dedicated database and control-plane database must be defined before implementation and reflected in the threat model.

**Important:** A dedicated VM is an isolation model, not high availability. A single VM remains a single point of failure. The contract must not imply zero downtime. Provide a tested SIP fallback to a human number/callback route, off-machine backups and incident monitoring.

## 9.5 Capacity baseline

The capacity figures below are internal planning hypotheses, not guarantees or vendor-certified performance claims.

| Deployment size | Planning concurrency | Product policy |
|---|---:|---|
| 4 vCPU / 8 GB | 2–4 calls | Small pilot only after benchmark |
| 8 vCPU / 16 GB | 5 calls initially | Recommended first paid deployment; benchmark to 8 before raising the limit |
| 16 vCPU / 32 GB | 10–15 calls | Later tier after real workload tests |

Capacity depends on LiveKit media load, audio codecs, agent-worker CPU, turn detection, model latency, network, SIP channel limits and provider rate limits. Compute the allowed concurrency as the minimum of the tested machine capacity and all provider/channel quotas.

Required load-test sequence before a customer concurrency promise:

1. One real SIP call for 10 minutes.
2. Two concurrent calls for 20 minutes.
3. Five concurrent calls for 30 minutes.
4. Eight concurrent calls for 30 minutes.
5. Ten to twelve stress calls for 15 minutes, if the provider and test environment permit.

The test must use the complete real pipeline: SIP + LiveKit + agent worker + Sarvam STT/LLM/TTS + database/tools. An SFU-only load test does not validate the full product.

## 9.6 Telephony/network constraints

- LiveKit SIP is a separate component in a self-hosted deployment.
- Default LiveKit SIP signaling and RTP ports must be opened according to the deployed version/configuration. Current LiveKit documentation lists SIP signaling on port 5060 and SIP RTP UDP ports 10000–20000 by default.
- LiveKit RTC UDP/TCP/TURN ports must also be configured according to the deployment guide and chosen network topology.
- `use_external_ip` / public IP advertisement and NAT behavior must be tested to avoid one-way audio.
- Normal Cloudflare orange-cloud proxying is for supported HTTP/HTTPS traffic; do not route SIP signaling or RTP media through the ordinary proxy. Use DNS-only records for direct SIP/media endpoints or a suitable Spectrum/network product where supported.
- Confirm provider-specific SIP transport, codec, IP allowlisting, port ranges, number type, KYC and calling restrictions before deployment.

## 9.7 Preferred technology stack

| Layer | Technology | Purpose / constraint |
|---|---|---|
| Language | TypeScript | Primary application language |
| Runtime | Node.js 22+ | Required baseline for LiveKit Agents JS |
| Client dashboard | Next.js + React | Client portal and internal operator UI |
| Backend API | Express.js | Modular control-plane and business API |
| Voice framework | LiveKit Agents JS | Call session and voice-agent runtime |
| Media / SIP | LiveKit Server + LiveKit SIP | Self-hosted for paying customers; LiveKit Cloud for demo |
| STT | Sarvam Saaras | Indian-language speech recognition; integration compatibility must be prototyped |
| TTS | Sarvam Bulbul V4 Flash | Indian-language speech generation; validate voice and latency |
| LLM | Sarvam 105B Conversations or a measured alternative | Agent reasoning through an internal adapter |
| Database | PostgreSQL | Durable source of truth |
| ORM / migrations | Drizzle ORM | Typed DB access and migrations |
| Vector retrieval | pgvector | Approved documents/FAQs only; not authoritative property facts |
| Cache / queue | Redis + BullMQ | Ephemeral coordination and post-call jobs |
| Validation | Zod | API, tool and workflow schema validation |
| Authentication | Better Auth | Dashboard/user authentication |
| Email | Resend | Transactional email and operator notifications |
| Payments | Cashfree | Setup payments and recurring plans where supported |
| DNS / edge / object storage | Cloudflare DNS, WAF, R2, Workers, Turnstile | Web traffic, security and private assets; not SIP/RTP proxying |
| Observability | OpenTelemetry, Prometheus, Grafana, Sentry, Pino | Traces, metrics, errors and structured logs |
| Deployment | Docker Compose initially | No Kubernetes requirement for the first production clients |
| CI/CD | GitHub Actions or equivalent | Tests, image build, deploy and rollback |

## 9.8 Provider compatibility gate — Sarvam + LiveKit Node.js

Do not assume every Sarvam realtime feature is available through a first-party LiveKit Node.js plugin.

The current LiveKit Sarvam STT guide documents `STTRealtime` for new Python agents and the legacy `STT` path as the Node.js option. The LiveKit Agents JS repository also specifies Node.js 22 or later. Before finalizing the production voice pipeline, engineering must run a spike to compare:

1. The supported Node.js Sarvam STT path.
2. A custom Node.js adapter to the required Sarvam realtime API, if the API contract permits it.
3. A temporary alternative STT provider if the latency/quality target cannot be met.

The adapter must preserve the internal STT contract so the business workflow does not depend on a vendor-specific SDK. Do not silently substitute providers in production without recording the model/provider change and running the evaluation suite.

## 9.9 Workflow runtime boundaries

The first workflow runtime is deliberately small and controlled. Candidate node types:

- `message`: speak a fixed or safely templated message.
- `collect`: collect a typed field and validate it.
- `condition`: branch using approved structured conditions.
- `tool`: execute an allowlisted backend tool.
- `handoff`: transfer or create callback task.
- `end`: close the flow.

Requirements:

- Workflow definitions are versioned JSON and schema validated.
- No arbitrary JavaScript execution or dynamic module loading.
- Tool inputs and outputs use strict schemas.
- Workflow steps, duration, tool calls and cost are bounded.
- Each call pins one immutable published workflow version.
- The MVP may use an operator-maintained configuration file/console rather than a polished drag-and-drop canvas.

## 9.10 Live-call architecture rule

Do not make live telephone conversations dependent on the separate Multi-Agent Orchestration Engine. The live path should stay predictable:

`Audio → STT → Conversation Controller → Approved Tool → TTS`

The orchestration engine can later handle post-call enrichment, property research or reporting asynchronously. It must not be in the critical path of answering a caller or confirming a booking.

---

# 10. Data model requirements

Every customer-owned record must include `tenant_id` unless it is physically and logically isolated in a dedicated tenant database. Control-plane records must reference a tenant through server-controlled IDs.

| Entity | Required purpose / key fields |
|---|---|
| Tenant | Business identity, status, timezone, plan, region and account owner |
| TenantMember | User, tenant, role and access scope |
| Deployment | Environment, dedicated runtime reference, active version, health and status |
| PhoneNumber | DID, provider reference, tenant/deployment mapping, status and routing metadata |
| BusinessProfile | Business name, hours, locations, greetings, holidays, escalation rules |
| AgentProfile | Voice, language, model configuration, disclosure and per-call limits |
| Workflow | Logical workflow identity and vertical template |
| WorkflowVersion | Immutable schema-versioned workflow config and publication metadata |
| Property | Property ID, type, sale/rent, price, currency, location, BHK, area, availability/status and data source |
| PropertySource | CSV/API/feed source, sync timestamps, freshness and field mapping |
| KnowledgeDocument | File reference, tenant, source, status, indexing metadata and retention policy |
| CustomerContact | Caller identity/contact data where consent and lawful purpose permit |
| Lead | Intent, requirements, qualification fields, status, assignment, call references |
| Appointment | Property, lead, slot, timezone, assigned agent/resource, status and idempotency key |
| CallSession | Provider call ID, room/session ID, tenant, deployment, workflow version and lifecycle |
| TranscriptSegment | Speaker, text, timestamps, confidence/metadata and retention flags |
| CallSummary | Summary, disposition, extracted requirements and next steps |
| ToolExecution | Tool name, input/output hashes, invocation ID, status, retry count and idempotency key |
| HandoffEvent | Trigger, target, attempt result, callback fallback and timestamps |
| IntegrationConnection | Provider, encrypted secret reference, scopes, mapping and health |
| IntegrationJob | Outbox job, event key, retry count, state and next retry time |
| UsageRecord | Call/minutes, provider usage, model token/character use, estimated cost and billable rating |
| BillingAccount | Plan, billing period, payment/subscription reference and status |
| AuditEvent | Actor, tenant, action, target, timestamp and relevant metadata |

## 10.1 Data integrity and isolation

- Every read/write must be tenant-scoped by authenticated server-side context or trusted DID resolution.
- Use database constraints for bookings and idempotency keys.
- Do not trust `tenant_id` supplied in an unauthenticated request or model tool call.
- Use PostgreSQL Row-Level Security where appropriate as a defence-in-depth layer.
- Include tenant/deployment scope in Redis keys, object-storage paths, vector queries and background-job payloads.
- Keep provider secrets encrypted and outside prompts, client UI, transcripts and ordinary logs.
- Store immutable workflow version IDs on call sessions.
- Define retention and deletion behavior for recordings, transcripts, leads, audit records and derived indexes.

---

# 11. API and integration requirements

The following are proposed logical routes, not a final OpenAPI contract. Exact paths and payloads should be fixed during API design.

## 11.1 Dashboard / control-plane API

| Route | Purpose |
|---|---|
| `POST /api/tenants` | Create a tenant (internal only) |
| `GET /api/tenants/:tenantId` | View permitted tenant data |
| `PATCH /api/tenants/:tenantId` | Update approved business/settings fields |
| `GET /api/deployments/:deploymentId` | View deployment status |
| `POST /api/deployments/:deploymentId/provision` | Request runtime provisioning (internal only) |
| `POST /api/deployments/:deploymentId/publish` | Publish a validated workflow/config version |
| `POST /api/deployments/:deploymentId/rollback` | Roll back new calls to a previous version |
| `GET /api/calls` | Search authorized call history |
| `GET /api/calls/:callId` | Call detail, transcript/summary and events |
| `GET /api/leads` | Search tenant-authorized leads |
| `POST /api/leads` | Create/update lead through validated service flow |
| `PATCH /api/leads/:leadId` | Update lead status/assignment |
| `GET /api/properties` | List/search properties |
| `POST /api/properties/import` | Upload/validate property CSV |
| `GET /api/appointments` | List appointments |
| `POST /api/appointments` | Create booking through booking service |
| `GET /api/usage` | Usage and cost estimates |
| `GET /api/integrations` | Integration health |

## 11.2 Voice tool contracts

The voice runtime must call a narrow set of typed tools. Initial contracts:

- `search_properties(criteria)`
- `get_property(property_id)`
- `create_or_update_lead(lead_payload, idempotency_key)`
- `get_available_slots(property_id, date_range, timezone)`
- `book_site_visit(lead_id, property_id, slot, idempotency_key)`
- `request_human_handoff(reason, summary, target)`
- `create_callback_task(lead_id, preferred_time, reason)`
- `send_property_link(contact, property_id, consent_reference)` (P1)

Tool requirements:

- Zod-validated arguments and outputs.
- Explicit permissions per tool and per tenant.
- Tool-level timeouts and bounded retries.
- Idempotency for side effects.
- Structured error classes (validation, not-found, stale-data, unauthorized, rate-limit, timeout, provider failure).
- Audit/logging with sensitive data redaction.
- The model receives only the minimum result fields required to continue the conversation.

## 11.3 External webhooks

- Verify provider signatures using the provider's documented signing method.
- Validate timestamp/replay window where supported.
- Deduplicate by provider event ID or deterministic idempotency key.
- Persist the event before acknowledging it.
- Return an accepted response only after durable receipt.
- Never let a webhook from one provider/account mutate another tenant.

## 11.4 CRM integration strategy

- Local PostgreSQL lead data is the source of truth for the product's own records.
- CRM sync is asynchronous.
- Use an outbox to preserve events across process restarts.
- Retry transient failures with bounded backoff.
- Surface authentication/permission/schema failures for operator correction.
- Reconcile ambiguous outcomes rather than blindly creating duplicate CRM records.
- First pilot supports one agreed CRM or generic approved webhook integration only.

---

# 12. Dashboard and operator-console requirements

## 12.1 Client dashboard navigation

### Overview
- Calls received, answered, failed and transferred.
- New leads and qualified leads.
- Site visits requested and confirmed.
- Usage minutes against included allowance.
- Integration health and actionable failures.

### Calls
- Filter/search call history.
- Call status, duration, caller, date, outcome and associated lead.
- Call summary and structured details.
- Transcript and recording only where enabled and permitted.
- Tool/action timeline showing whether each business operation succeeded.

### Leads
- Lead table, filters and status.
- Caller requirements and qualification reasons.
- Assigned sales agent and follow-up status.
- Related calls and appointments.

### Properties
- Property list and detail.
- Status and freshness indicators.
- CSV import/export where allowed.
- Validation errors and last successful sync.

### Appointments
- Confirmed visits, cancellations and reschedules.
- Property, caller, date/time, timezone and assigned person.
- Booking source and confirmation status.

### AI Agent
- Agent status, configured languages and approved voice.
- Business greeting, operating hours and basic settings.
- Change request flow for advanced workflow behavior; no general workflow graph editor in MVP.

### Integrations
- Phone/SIP status.
- CRM/calendar connection status.
- Last success/failure and reauthorization action where applicable.

### Usage & Billing
- Plan, included minutes, used minutes and overage estimate.
- Billing history and payment status.
- Alerts at configured usage thresholds.

### Team & Settings
- Members and roles.
- Business profile and retention/recording policy.
- Contact destinations for handoff and alerts.

## 12.2 Internal operator console

Must provide:

- Tenant and deployment lifecycle.
- Provider credentials references and connection tests.
- DID/SIP routing setup and validation.
- Workflow draft, validation, publish and rollback.
- Property data import mapping and validation.
- Call traces and stage-level timings.
- Model, STT, TTS, SIP and tool errors.
- Active concurrency and infrastructure health.
- Cost and usage by tenant and provider.
- Failed CRM jobs and retry/reconciliation actions.
- Audit log for privileged changes.

The operator console must redact secrets and should not expose customer data beyond the support policy.

---

# 13. Billing, packaging and unit economics

## 13.1 Commercial model

The product is sold as a managed service with:

1. One-time onboarding/setup fee.
2. Recurring monthly subscription that includes a fixed number of agent-connected minutes.
3. Overage charge for usage beyond the included allowance.
4. Separately scoped fees for custom integrations, additional workflows, extra numbers/branches or work outside the agreed package.

The business should not advertise only a cheap per-minute figure. A dedicated customer deployment creates fixed monthly cost even when call usage is low.

## 13.2 Estimated per-customer fixed cost

Planning baseline: one dedicated 8 vCPU / 16 GB VM for each paying customer.

| Fixed component | Monthly estimate |
|---|---:|
| Dedicated server | ₹7,000–₹14,000 |
| Backup, monitoring, storage and operational overhead | ₹1,000–₹2,000 |
| Indian phone number rental (example provider rate) | About ₹200 |
| **Estimated fixed monthly cost** | **₹8,200–₹16,200** |

These are estimates for planning, not a supplier quote. Actual prices vary by region, provider, tax, storage, backup policy, data transfer, DDoS/network needs and commitment term. The estimate assumes a single-machine deployment and does not include a full high-availability standby server.

## 13.3 Estimated variable cost per agent-connected minute

| Component | Planning estimate |
|---|---:|
| Sarvam STT | About ₹0.49/min at pay-as-you-go rate |
| Sarvam TTS | About ₹0.80–₹1.20/min assuming 400–600 generated characters/min at ₹2/1,000 characters |
| LLM | About ₹0.03/min under an illustrative token-usage assumption; highly prompt/model dependent |
| Indian SIP telephony | About ₹0.38/min in the cited domestic SIP rate example |
| **Estimated variable cost** | **About ₹1.70–₹2.10/min** |

This is a usage model, not a guaranteed unit price. Actual cost changes with silence, audio billed by the STT provider, response length, language, token/context size, retries, model selection, transfer legs and negotiated provider pricing. Reconcile actual usage with provider invoices.

## 13.4 Estimated total cost by monthly usage

| Agent-connected minutes/month | Estimated total operating cost/month |
|---:|---:|
| 1,000 | ₹9,900–₹18,300 |
| 3,000 | ₹13,300–₹22,500 |
| 5,000 | ₹16,700–₹26,700 |
| 10,000 | ₹25,200–₹37,200 |

Total = fixed cost + variable minutes × estimated variable cost. Excludes GST, human support labour, sales/customer-acquisition cost, custom integration work and non-standard telephony charges.

## 13.5 Proposed launch packages

These are recommended starting list prices for India-first managed deployments. Validate willingness to pay and actual costs through the first customers. All prices are before GST.

| Package | Monthly price | Included agent minutes | Overage | One-time setup |
|---|---:|---:|---:|---:|
| **Launch** | **₹29,999** | 1,000 | ₹5.50/min | ₹25,000–₹35,000 |
| **Growth** | **₹44,999** | 3,000 | ₹4.50/min | ₹40,000–₹60,000 |
| **Multi-branch** | **₹69,999** | 5,000 | ₹4.25/min | ₹60,000+ |

### Proposed package entitlements

| Capability | Launch | Growth | Multi-branch |
|---|---|---|---|
| Dedicated customer runtime | Yes | Yes | Yes |
| Included agent minutes | 1,000 | 3,000 | 5,000 |
| Initial branches | 1 | Up to 3, subject to discovery | Up to 5, subject to discovery |
| Phone numbers | 1 | Up to 2 | Up to 5 |
| Real-estate workflow | 1 | 1 configurable workflow | 1 configurable workflow with branch routing |
| Property inventory source | 1 import/API source | 1 primary source | Source count scoped in discovery |
| Booking calendar/resource | 1 | Multiple resources if supported | Multiple resources if supported |
| Dashboard | Core | Core + team/lead views | Multi-branch views |
| CRM integration | One basic agreed integration may be separately scoped | One agreed integration | Integration scope agreed during discovery |
| Monitoring | Automated monitoring | Automated monitoring + periodic review | Automated monitoring + scheduled operational review |

Entitlements such as branch count, number count, CRM connectors and calendar complexity must be confirmed in the order form. Do not include unlimited integrations or unlimited custom workflow changes.

## 13.6 Unit contribution illustration

| Package | Revenue/month | Estimated cost range at included minutes | Contribution before labour/sales/GST |
|---|---:|---:|---:|
| Launch | ₹29,999 | ₹9,900–₹18,300 | ₹11,699–₹20,099 |
| Growth | ₹44,999 | ₹13,300–₹22,500 | ₹22,499–₹31,699 |
| Multi-branch | ₹69,999 | ₹16,700–₹26,700 | ₹43,299–₹53,299 |

This is not net profit. It excludes support labour, implementation amortization, sales, taxes, payment fees, failed-payment risk, standby capacity and unexpected provider usage. A customer that requires frequent manual support or heavy custom development can be unprofitable even when the cloud cost appears covered.

## 13.7 Billing definitions and rules

- **Included minutes:** agent-connected voice-session minutes within the monthly billing period.
- **Billable duration:** based on the measured call/session duration and the telephony/model provider's rating rules. The customer contract must disclose rounding/pulse behavior.
- **Transfer leg:** carrier charges for an outbound leg or continued call after transfer may be separately itemized or passed through; do not silently treat them as included AI minutes.
- **Overage:** charged at the package-specific per-minute rate after included allowance is consumed.
- **Unused minutes:** do not roll over unless a commercial exception is written into the contract.
- **Usage alerts:** target alerts at 80% and 100% of allowance; final thresholds configurable.
- **Spending limit:** customer may define a hard cap or authorize automatic overage. Default should be disclosed before activation.
- **Billing period:** monthly, aligned to subscription date or calendar month as specified in the order form.
- **Setup fee:** due before implementation begins unless an exception is approved.
- **Custom work:** new CRM adapter, non-standard workflow, migration or bespoke API integration is separately scoped and quoted.
- **Tax:** all listed prices exclude GST and applicable taxes.

## 13.8 Commercial guardrails

- Do not promise unlimited calls, unlimited minutes or unlimited customization.
- Do not provision dedicated production infrastructure for unpaid prospects.
- Do not promise 24/7 human support merely because the AI agent can answer calls 24/7.
- State clearly that one dedicated VM does not provide high availability.
- Review actual cost per minute and server utilization monthly.
- Re-price if provider rates, currency, usage patterns or capacity requirements materially change.
- Require a minimum initial contract term (proposed: three months) for dedicated deployments, subject to customer validation and contract review.

---

# 14. Non-functional requirements

## 14.1 Voice latency and experience

Measure each stage separately:

- End-of-turn detection.
- STT finalization / partial transcript delay.
- LLM time-to-first-token.
- Tool execution latency.
- TTS time-to-first-audio.
- End-of-turn to first audible response.

**Initial engineering objective:** target p95 end-of-turn-to-first-audio of 2.5 seconds or better under the defined baseline load. This is a test target, not an externally guaranteed SLA. Record language, model, region, network, codec and concurrency with every benchmark.

## 14.2 Correctness

- No unsupported exact property facts in the golden test suite.
- No duplicate confirmed appointment from retries or concurrent requests.
- No false success statement for booking, transfer, lead creation or message sending.
- All critical values with uncertain speech recognition are confirmed before side effects.
- Every lead and booking has a traceable call/reference ID.

## 14.3 Availability and recovery

- Establish a target availability baseline after pilot testing; do not publish an SLA before measuring production behavior.
- Automated monitoring should detect runtime, SIP, database, queue and provider failures.
- Use off-machine backups and documented restore tests.
- Provide an agreed carrier-level or SIP-level human fallback route where possible.
- Call worker crashes must create an interrupted-call record and preserve any already committed business state.
- The system must reconcile ambiguous side effects before retrying.

## 14.4 Security

- TLS for network traffic.
- Encryption at rest for databases, backups, recordings and documents.
- Secrets stored in encrypted secret storage or a dedicated secret manager.
- Least-privilege service accounts and scopes.
- Role-based access for client and internal users.
- Tenant scoping across APIs, SQL, cache, vector search, queues and object storage.
- Signed webhook verification and replay/deduplication controls.
- Audit events for privileged changes and sensitive data access.
- No credentials or full sensitive payloads in prompts, transcripts or general logs.

## 14.5 Privacy and data governance

- Define recording policy, disclosure text, consent handling and retention with each client and market before activation.
- Recording must be configurable and disabled where consent/policy does not permit it.
- Support retention and deletion workflows for audio, transcripts, summaries, lead data and derived indexes, subject to lawful retention obligations.
- Minimize caller data collection.
- Restrict access to call recordings and transcripts by role.
- Define data residency and cross-border processing expectations contractually.
- Obtain appropriate legal/provider review of Indian telecom, telemarketing, privacy, consent and recording requirements before production. This PRD is not legal advice.

## 14.6 Scalability

- Scale voice workers based on tested concurrency, CPU/memory, media traffic and provider quotas—not only call count.
- Enforce per-tenant concurrency and cost limits.
- Monitor database pool saturation, queue backlog and provider rate limits.
- Keep post-call tasks asynchronous.
- Support per-client deployment upgrades and rollback.

## 14.7 Observability

Every call trace should correlate, where safe:

- `tenant_id`
- `deployment_id`
- `call_id`
- `workflow_version`
- `agent_version`
- `tool_invocation_id`
- provider request IDs
- model/provider versions

Logs must be structured, redacted and time-synchronized. Operational traces must not expose raw credentials or unnecessary personal data.

---

# 15. Critical edge cases and expected behavior

| Area | Edge case | Required behavior |
|---|---|---|
| Telephony | Unknown/inactive DID | Reject safely; do not start another tenant's agent |
| Telephony | Immediate hang-up | Close session and record short-call outcome; do not create a fabricated lead |
| Telephony | SIP provider unavailable | Trigger approved fallback route or record failure and alert operator |
| Telephony | One-way audio / NAT issue | Detect/alert through test and monitoring; do not claim healthy call until verified |
| Audio | Background noise | Ask caller to repeat; do not save uncertain values as confirmed |
| Audio | Caller interrupts | Stop/cancel generated speech and listen again |
| Audio | False barge-in | Resume/clarify without repeating long content unnecessarily |
| Audio | Silence | Prompt a limited number of times, then end or offer callback/human route |
| Audio | STT outage | Use validated fallback or escalate; do not invent transcript |
| Audio | TTS outage | Use fallback voice if configured or transfer/end politely |
| Conversation | Caller changes budget/location | Update structured requirements and rerun search |
| Conversation | Contradictory buy/rent intent | Ask clarifying question before branching |
| Conversation | Ambiguous budget/date/number | Read back and confirm before using it |
| Conversation | Caller refuses contact info | Continue general information where possible; do not force capture |
| Inventory | Property sold/reserved | Do not state as available |
| Inventory | Property data stale | Disclose need to confirm; create staff task where appropriate |
| Inventory | Price absent | Do not infer or approximate price |
| Inventory | Multiple sources conflict | Apply approved authority order or escalate |
| Inventory | No match | Explain no exact match and ask before broadening search |
| Identity | Hidden caller ID | Ask for a number only if needed for lead/booking/follow-up |
| Identity | Shared/recycled number | Do not treat phone number alone as verified identity |
| Lead | Possible duplicate | Flag possible match; do not blindly merge different requirements |
| Booking | Two callers request same slot | Only one transaction can confirm the slot |
| Booking | Agent/resource unavailable | Offer a valid alternative or callback |
| Booking | Caller changes date | Recheck current availability |
| Booking | Timeout after booking commit | Reconcile by idempotency key/reference before retry |
| Booking | Caller disconnects during booking | Determine actual state; do not guess or send false confirmation |
| Tools | Malformed tool response | Do not present incomplete data as verified |
| Tools | Duplicate tool invocation | Idempotency or reconciliation prevents duplicate side effect |
| Tools | Unauthorized tool request | Deny at backend regardless of model instruction |
| AI | Prompt injection in brochure | Treat document as untrusted data; never change policy/tool permissions |
| AI | Excessive tool loop | Enforce step, call, duration and cost limits |
| CRM | CRM unavailable | Preserve local record and retry asynchronously |
| CRM | Token expired | Mark integration unhealthy and request reauthorization |
| CRM | Duplicate webhook | Deduplicate by event ID/idempotency key |
| Handoff | Human does not answer | Create callback task or alternate route; never claim transfer success |
| Handoff | Caller asks for human immediately | Attempt handoff without forcing qualification first |
| Security | Cross-tenant access attempt | Deny, audit and alert where appropriate |
| Privacy | Recording consent absent/refused | Apply configured recording policy; continue only with permitted processing |
| Runtime | Voice worker crashes | Record interruption, preserve committed business state and offer fallback where possible |
| Runtime | Machine unavailable | Carrier/SIP fallback if configured; notify operations; do not promise seamless continuation |
| Billing | Usage webhook duplicated | Idempotently process usage event |
| Billing | Provider cost differs from estimate | Reconcile and use actual invoices/approved rating rules |

---

# 16. Testing and AI evaluation strategy

## 16.1 Test layers

| Layer | Required coverage |
|---|---|
| Unit | Qualification rules, field validators, workflow nodes, tool contracts, pricing/usage calculations |
| Integration | PostgreSQL, property search, calendar, CRM, SIP and provider adapters |
| API | Authentication, authorization, schema validation, rate limits and tenant isolation |
| Voice pipeline | Audio streaming, STT/TTS, VAD, turn detection and interruption handling |
| End-to-end | Real telephone call through to lead creation, booking and handoff |
| Failure injection | Model outage, tool timeout, database/Redis failure, worker restart, CRM outage and SIP failure |
| Load | Concurrent full-pipeline calls, active duration, call setup and post-call backlog |
| AI evaluation | Intent, transcription, field extraction, factual grounding, tool selection and task completion |
| Security | Cross-tenant access, prompt injection, secrets, webhook verification and permission enforcement |
| Billing | Duplicate events, usage reconciliation, included minutes and overage calculations |

## 16.2 Golden evaluation dataset

Create an initial versioned suite of approximately 140 representative scenarios. This is a test-data target, not a quality claim.

| Category | Initial target |
|---|---:|
| Normal customer journeys | 40 |
| Speech and conversation edge cases | 25 |
| Property fact accuracy | 25 |
| Booking and CRM failures | 20 |
| Security and tenant isolation | 15 |
| Provider and infrastructure failures | 15 |
| **Total** | **140** |

Each scenario should include:

```text
scenario_id
tenant_config
workflow_version
customer_audio_or_script
initial_property_inventory
expected_intent
expected_extracted_fields
expected_tool_calls
expected_tool_arguments
expected_business_state
expected_response_constraints
expected_final_outcome
```

## 16.3 Deterministic checks

Automated checks must verify:

- Correct property ID and facts.
- No property outside the tenant's inventory is returned.
- Tool calls and arguments match expected values.
- Lead records contain confirmed information.
- Booking uniqueness and idempotency hold.
- Transfer and callback results are correctly represented.
- CRM retries do not lose or duplicate local records.
- Provider cost and usage events reconcile within the documented billing rules.

Human review should evaluate naturalness, pronunciation, interruption quality, language suitability, politeness, question burden and communication of uncertainty.

## 16.4 Benchmark record

Every benchmark must record:

- Git commit SHA.
- Agent and workflow versions.
- Prompt version.
- STT/LLM/TTS provider and model versions.
- Dataset version.
- Environment, region and telephony provider.
- Hardware configuration and concurrency.
- Results, calculation method and raw traces.

Do not publish accuracy, latency, concurrency or conversion claims without a stored benchmark or production evidence.

---

# 17. Analytics and success metrics

## 17.1 Customer/business metrics

| Metric | Definition |
|---|---|
| Eligible calls answered | Eligible inbound calls answered by the agent |
| Enquiries captured | Calls that resulted in a usable lead or callback request |
| Lead completion rate | Leads with the required fields for the client's agreed definition |
| Qualified lead rate | Leads meeting explicit business-approved qualification rules |
| Site visits requested | Callers who expressed an intent to visit |
| Site visits confirmed | Bookings persisted and confirmed by the booking system |
| Human follow-up time | Time from lead creation to first human follow-up event |
| Cost per qualified lead | Total service/provider cost divided by qualified leads under the agreed attribution definition |
| Visit attendance | Attendance status entered by the business, where available |

Do not equate a site visit booked with a sale. Downstream sales attribution requires the client's CRM process and an agreed attribution window.

## 17.2 Voice/platform metrics

- Call connection and completion rate.
- First-audio latency p50/p95/p99.
- STT, LLM, TTS and tool latency/error rate.
- Barge-in recovery quality.
- Property search correctness.
- Lead capture accuracy.
- Booking success and duplicate rate.
- Human transfer success/failure rate.
- CRM sync success and pending-job age.
- Active calls and max concurrent calls.
- CPU, RAM, disk, network and packet loss.
- Provider usage and cost by tenant/call.

## 17.3 Initial quality gates

Before allowing a paid pilot to handle real calls:

- Zero cross-tenant disclosure in the security test suite.
- Zero duplicate confirmed bookings in concurrency/idempotency tests.
- No unsupported exact property claims in the golden dataset.
- Every critical side effect is persisted and traceable.
- Every failed transfer has a recorded fallback outcome.
- A real SIP test call succeeds in both audio directions.
- Operator can find and diagnose provider and tool failures.
- Client-approved disclosure, recording and retention settings are applied.
- Tested concurrency and customer usage limits are documented.

---

# 18. Service operations and customer lifecycle

## 18.1 Customer onboarding process

| Stage | Owner | Required output |
|---|---|---|
| 1. Fit qualification | Sales / founder | Customer type, call volume, business problem and decision-maker confirmed |
| 2. Discovery | Founder / solution designer | Current call workflow, failure points, expected results and escalation rules documented |
| 3. Data/integration review | Engineering / customer admin | Inventory, CRM, calendar and phone-number feasibility checked |
| 4. Commercial approval | Both parties | Setup fee, recurring plan, included minutes, overage and scope agreed |
| 5. Access and compliance intake | Customer + service operator | Authorized API access, number ownership/KYC, consent, retention and legal review items collected |
| 6. Workflow blueprint | Solution designer | Call flow, fields, actions, exceptions and human handoff approved |
| 7. Configuration | Implementation | Tenant, property data, agent profile, integrations and workflow configured |
| 8. Staging test | Engineering + customer | Scripted and real phone tests passed |
| 9. Acceptance | Customer owner | Documented sign-off and known limitations accepted |
| 10. Production activation | Operations | DID route enabled, monitoring and fallback verified |
| 11. Optimization | Service team + customer | Call reviews, KPI review and approved workflow improvements |

## 18.2 Customer responsibilities

The customer must:

- Provide accurate property data and define the authoritative source.
- Keep prices, availability and property statuses current.
- Provide approved business rules and escalation contacts.
- Provide access to calendar/CRM systems they own or authorize.
- Ensure staff availability for transfers and callbacks.
- Approve AI/recording disclosures and retention settings with appropriate advice.
- Inform the service provider when business processes, inventory or contact routes change.

## 18.3 Service-provider responsibilities

The service provider must:

- Configure and test the agreed workflow.
- Securely handle credentials and customer data.
- Deploy and monitor the dedicated runtime.
- Track usage and provider costs.
- Maintain backups and test restore procedures.
- Investigate incidents and failed integrations.
- Communicate known limitations and changes.
- Avoid changing customer-approved behavior without appropriate review.

## 18.4 Support and operational commitments

- The AI agent's answering hours and the service provider's human support hours are separate contract items.
- Automated monitoring can run continuously; this does not imply guaranteed 24/7 human engineering support.
- Human support response targets must be selected and written into each package/contract before launch.
- Incident severity, notification channel, maintenance window and escalation contacts must be defined per customer.

---

# 19. Release roadmap

## Phase 0 — Working demo on LiveKit Cloud

**Goal:** demonstrate a real inbound call and one end-to-end real-estate journey.

Build:
- One development tenant.
- One DID and SIP route suitable for testing.
- One agent profile and real-estate workflow.
- Small property dataset with known ground truth.
- Structured property search.
- Lead capture.
- Site-visit availability and booking test.
- Human transfer/callback test.
- Basic call traces, summaries and usage tracking.

**Exit criteria:** a real phone caller can ask for a property, receive inventory-grounded results, create a usable lead and complete a confirmed booking or a safe handoff.

## Phase 1 — First controlled paid customer

**Goal:** move a validated workflow to a dedicated customer deployment.

Build:
- Shared control plane foundation.
- Dedicated deployment recipe using Docker Compose.
- LiveKit Server + SIP + Agents JS.
- Per-customer database/config isolation.
- Backup and restore process.
- Client dashboard for calls, leads, properties and appointments.
- Operator console and alerting.
- Usage metering and monthly statement.
- One agreed CRM/webhook integration if contract requires it.
- Customer acceptance and incident runbooks.

**Exit criteria:** first customer deployment passes security, real-call, failure-injection and concurrency tests and is accepted by the customer.

## Phase 2 — Operational hardening

Build:
- Automated deployment/upgrade/rollback.
- Usage threshold notifications and Cashfree billing automation.
- Better CRM retry/reconciliation dashboard.
- Improved property sync/import and freshness checks.
- WhatsApp follow-up with consent and approved templates.
- Improved monitoring, backup verification and service support procedures.

**Exit criteria:** repeated customer onboarding can be delivered with predictable engineering effort and documented operating cost.

## Phase 3 — Reuse validation

Only after multiple real-estate customers:
- Improve configuration templates and supported workflow nodes.
- Add additional CRM/calendar/telephony adapters based on paid demand.
- Measure what onboarding work is reusable versus bespoke.
- Validate any second vertical separately before marketing a universal platform.

**Exit criteria:** repeated deployments show lower setup effort without reducing reliability or tenant isolation.

---

# 20. Definition of done — first production pilot

The first customer pilot is not production-ready until all of the following are true:

1. One active inbound number resolves to the correct client deployment.
2. The caller hears the client-approved greeting and required disclosure.
3. The agent can handle the agreed language(s) in a real phone test.
4. The caller can state and revise property requirements during the call.
5. Property search uses tenant-scoped authoritative inventory.
6. Exact property facts are grounded in structured records; missing/stale facts are not invented.
7. Lead creation/update stores confirmed information and call reference.
8. Caller refusal to provide optional details does not cause false or forced lead creation.
9. Site-visit availability is checked against the configured authoritative source.
10. Concurrent booking tests prove that one exclusive slot cannot be double-booked.
11. A retry after ambiguous booking outcome reconciles before a second attempt.
12. Human transfer is tested; failure creates a valid fallback callback task or route.
13. CRM failure does not lose the local lead; retry state is visible.
14. Call summary, disposition, key fields and tool events are persisted.
15. Workflow version is immutable for the duration of a call.
16. Cross-tenant access tests pass for calls, leads, properties, recordings, documents, tools and integrations.
17. Provider credentials are not exposed to models, client users or ordinary logs.
18. Recording, consent, retention and deletion settings are approved and configured.
19. SIP audio is verified in both directions.
20. Full-pipeline concurrency has been tested and the customer limit is documented.
21. Operator can inspect call errors, model/provider latency, tool failures and usage cost.
22. Off-machine backup and restore have been tested.
23. Human fallback and machine-outage behavior are documented.
24. Customer signs an acceptance checklist and understands known limitations, support hours and non-HA deployment model.

---

# 21. Risks, dependencies and mitigations

| Risk / dependency | Impact | Mitigation |
|---|---|---|
| Sarvam realtime STT integration in Node.js differs from Python support | Delayed or degraded realtime speech pipeline | Build a technical spike and adapter before committing the final model path |
| STT misrecognizes locations, amounts or names | Incorrect search, lead or booking | Confirm critical fields and create accent/language-specific tests |
| Provider latency varies by region | Poor conversation experience | Benchmark each stage using real Indian SIP calls and the chosen model region |
| Property data is stale | Caller receives false availability or price | Authoritative source, freshness timestamp, validation and human confirmation path |
| Client cannot provide clean inventory | AI cannot reliably search properties | Paid data-cleanup/integration scope or reject pilot until source quality is adequate |
| Booking race/timeout | Double booking or false confirmation | DB transaction/constraint, idempotency and reconciliation |
| CRM/calendar API outage | Delayed or lost external sync | Local source of truth, transactional outbox and retry dashboard |
| SIP provider limits or number restrictions | Calls fail or cannot be provisioned | Confirm number availability, KYC, channels, rate limits and provider support before sale |
| Dedicated VM failure | Customer voice service unavailable | Single-point-of-failure disclosure, backup, monitoring and carrier/SIP human fallback |
| Cloudflare proxy misconfiguration | SIP/RTP connectivity failure | Keep non-HTTP signaling/media routes direct or use an appropriate supported network product |
| Per-customer VM cost too high for small clients | Weak gross margin | Qualify customer economics; later validate a shared isolated runtime tier |
| Every customer requires bespoke development | Service does not scale | Limit supported workflow/tool catalog and quote new adapters separately |
| Recording/privacy rules vary by market | Legal and trust risk | Market-specific review, configurable controls and documented consent policy |
| AI claims an action succeeded when it failed | Business and reputational harm | Backend-confirmed results only; deterministic tests |
| No proof of customer value | Poor retention and referrals | Baseline call outcomes and review lead/visit KPIs with client |
| Price underestimates actual costs | Margin loss | Usage metering, provider invoice reconciliation and monthly price review |

---

# 22. Open decisions to close during first customer discovery

| Decision | Current recommendation | Must be confirmed before production |
|---|---|---|
| Exact legal product/brand name | Working title only | Brand and contract entity |
| First customer subtype | Residential brokerage/agency or builder | One specific pilot customer |
| First geographic market | India | City, telecom route and business hours |
| Initial supported languages | English, Hindi, Hinglish where validated | Real caller language mix and test recordings |
| SIP provider | Provider adapter; Plivo rate used as planning example | Number availability, KYC, channel capacity, routes and actual tariff |
| Sarvam STT path | Target Sarvam; Node compatibility spike required | Legacy vs realtime/custom adapter and latency quality |
| LLM | Sarvam 105B Conversations candidate | Model suitability, latency, tokens, rate limits and fallback |
| TTS | Bulbul V4 Flash candidate | Voice selection, pronunciation, interruption behavior and commercial terms |
| Property inventory source | CSV import or API | Actual source and authoritative fields |
| Calendar | One agreed availability source | Client calendar, staff/resource mapping and timezone |
| CRM | One agreed connector if required | CRM name, API scopes, field mapping and ownership |
| Recording | Configurable, default conservative | Consent, policy, retention and storage location |
| Human handoff | Transfer plus callback fallback | Target numbers, operating hours and no-answer rules |
| Customer deployment data split | Per-customer runtime/data isolation | Exact database, backup and control-plane boundary |
| Paid VM | 8 vCPU / 16 GB initial planning target | Provider/region, disk, network and benchmark result |
| Concurrency promise | 5 concurrent calls initially | Load test and SIP/model provider limits |
| Subscription pricing | Three proposed packages in this PRD | Customer willingness to pay, setup scope and final order form |
| Usage rating | Agent-connected minutes and overage | Rounding, transfer-leg charges and invoice reconciliation |
| Support terms | Automated monitoring; human support hours contract-specific | Business-hours definition, severity and response target |
| Legal/privacy | Review required | Indian telecom, privacy, recording and customer contractual obligations |

---

# 23. Glossary

| Term | Meaning |
|---|---|
| Agent-connected minute | A unit of time during which the AI agent is actively connected to the caller, rated using the agreed billing method |
| Tenant | A real-estate customer/business isolated from other customers |
| Control plane | Shared services for users, billing, tenant registry, dashboard and deployment management |
| Customer runtime | Dedicated voice/media and business runtime deployed for one customer |
| Data plane | Services processing active calls and business actions |
| DID | Direct Inward Dialing number used to identify the called business |
| SIP trunk | Telephony connection between carrier/provider and LiveKit SIP |
| STT | Speech-to-text / speech recognition |
| TTS | Text-to-speech generation |
| LLM | Large language model used for conversational interpretation and response generation |
| Tool | Backend function the agent may request through a validated contract |
| Idempotency key | Unique key ensuring retrying an operation does not create duplicate side effects |
| Outbox | Durable record of events/jobs to be processed asynchronously |
| RAG | Retrieval-augmented generation, used for approved descriptive knowledge rather than authoritative numeric property facts |
| Workflow version | Immutable version of the configured call flow used by a call |
| Warm handoff | Transfer process in which context is prepared or shared before connecting a caller to a human |

---

# 24. Product decision summary

The first product is a **managed AI receptionist for Indian real-estate businesses**. It answers inbound calls, searches verified property inventory, captures qualified leads, books site visits and hands off to people when needed.

Build the first working demo on LiveKit Cloud. After real-call validation and a signed customer, deploy a dedicated self-hosted runtime per customer while maintaining a shared control plane for account, dashboard, billing and deployment operations.

Use TypeScript/Node.js 22+, Express, LiveKit Agents JS, Sarvam model APIs, PostgreSQL, Redis/BullMQ, Better Auth, Resend, Cashfree and Cloudflare services. Confirm the Sarvam realtime STT integration path in Node.js before committing the final speech pipeline.

Start with one business, one number, one agent, one inventory source and one booking method. The default paid deployment is planned around 8 vCPU / 16 GB RAM and a conservative initial concurrency limit of five simultaneous calls, raised only after full-pipeline load testing.

Use the proposed Launch, Growth and Multi-branch packages as initial commercial hypotheses, not validated market facts. Charge a setup fee, a monthly subscription and overage for usage beyond the included allowance. Keep custom integration work separately scoped.

**The product is ready when a real caller can describe a property need, receive accurate inventory-grounded results, become a usable lead, book a genuinely available site visit or reach a human—and every important result is persisted, traceable and recoverable.**

---

# 25. References and implementation reading

Provider pricing and documentation can change. Re-check the linked pages before implementation, commercial quotation or SLA commitment.

- [Sarvam API pricing and rate limits](https://docs.sarvam.ai/api/getting-started/pricing)
- [Sarvam API pricing page](https://www.sarvam.ai/api-pricing)
- [LiveKit Sarvam STT plugin guide](https://docs.livekit.io/agents/models/stt/sarvam/)
- [LiveKit Agents JavaScript repository](https://github.com/livekit/agents-js)
- [LiveKit self-hosted deployments for agents](https://docs.livekit.io/deploy/custom/deployments/)
- [LiveKit self-hosted SIP server](https://docs.livekit.io/transport/self-hosting/sip-server/)
- [LiveKit ports and firewall requirements](https://docs.livekit.io/transport/self-hosting/ports-firewall/)
- [LiveKit self-hosting overview](https://docs.livekit.io/transport/self-hosting/)
- [LiveKit Cloud pricing](https://livekit.com/pricing)
- [Plivo India SIP trunk pricing](https://www.plivo.com/sip-trunking/pricing/in/)
- [Cloudflare network ports](https://developers.cloudflare.com/network/ports/)
- [Cashfree Payments documentation](https://www.cashfree.com/docs/)
- [Better Auth documentation](https://www.better-auth.com/docs)
- [Resend documentation](https://resend.com/docs)

## Source documents incorporated

- Real Estate Voice AI — Complete High-Level Design.
- Real Estate Voice AI: The real problems you need to solve / edge-case and MVP notes.
- Managed Voice AI Agent Platform PRD draft, adapted to the later real-estate-first launch and dedicated-runtime decisions.
