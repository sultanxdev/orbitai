# Real Estate Voice AI — Engineering, Launch, SEO/GEO & Career-Readiness Checklist

> **Purpose:** Turn the Real Estate Voice AI project into a credible, demonstrable engineering project for a portfolio, startup opportunities, and remote software-engineering roles.
>
> **Product scope:** India-first, inbound real-estate voice receptionist. The system answers calls, searches verified property inventory, captures and qualifies leads, books site visits, and hands off to a human when required.
>
> **Status:** Project execution checklist. Check items only when they are implemented and verified. Do not claim production readiness, customer usage, accuracy, uptime, latency, or business impact without evidence.

---

## 0. Recommended public identity and URL structure

### Subdomain recommendation

Do **not** use `real-state.sultanx.dev`. The correct term is *real estate*, not *real state*.

Recommended setup:

| Purpose | Recommended URL | Indexing |
|---|---|---|
| Portfolio case study | `https://sultanx.dev/projects/real-estate-voice-ai` | Indexable |
| Public project/demo landing page | `https://realestate.sultanx.dev` | Indexable only if it contains useful, original public content |
| Authenticated client dashboard | `https://app.realestate.sultanx.dev` | Noindex and authentication required |
| API | `https://api.realestate.sultanx.dev` | Not a public content destination; restrict access as appropriate |
| Staging environment | `https://staging.realestate.sultanx.dev` | Noindex; access-controlled where possible |

**Best practical choice:** Put the detailed engineering case study on your existing portfolio domain at `/projects/real-estate-voice-ai`. Use `realestate.sultanx.dev` for the live product experience or demo. This keeps your hiring story on your main portfolio while giving the running project a clean URL.

If the product later receives its own brand and domain, keep the portfolio case study URL and update its live-demo link. Do not create several near-identical public sites just to target more keywords.

### DNS and domain checklist

- [ ] Decide the canonical hostname: `realestate.sultanx.dev`.
- [ ] Create the required DNS record in the authoritative DNS provider. Use the exact CNAME/A target supplied by the deployment platform; do not guess the target.
- [ ] Add the custom domain inside the hosting platform (Cloudflare Workers, Vercel, or the selected host).
- [ ] Confirm the hostname resolves to the intended deployment.
- [ ] Confirm HTTPS certificate issuance and automatic renewal.
- [ ] Redirect HTTP to HTTPS.
- [ ] Choose one canonical host; redirect alternate hostnames rather than serving duplicate copies.
- [ ] Check `www` behavior only if you create a `www` hostname; do not add DNS records without a purpose.
- [ ] Keep email-related MX, SPF, DKIM and DMARC records intact when editing DNS.
- [ ] Keep provider verification TXT/CNAME records DNS-only when the provider requires ordinary DNS verification.
- [ ] Do not proxy SIP signalling or RTP media through the normal Cloudflare HTTP proxy. Use provider-supported SIP/media networking and DNS settings.
- [ ] Test DNS resolution from more than one network and test the site using HTTPS.

**Cloudflare note:** Proxied records route supported web traffic through Cloudflare; DNS-only records resolve directly. Cloudflare's ordinary proxy is not a generic proxy for arbitrary SIP/RTP media traffic. See the Cloudflare proxy documentation in the references.

---

## 1. Product positioning and scope lock

- [ ] Give the project a stable working name: **Real Estate Voice AI**. Do not spend days choosing a brand name before validating the workflow.
- [ ] Write a one-sentence value proposition: **An AI receptionist that turns inbound property enquiries into verified property matches, qualified leads and confirmed site visits.**
- [ ] Define the first customer profile: one real-estate brokerage, agency, builder or developer.
- [ ] Choose one initial geography/city for the demo inventory.
- [ ] Choose one narrow inventory type for the first end-to-end demo (for example, residential apartments for sale).
- [ ] Define the initial call direction as inbound.
- [ ] Define supported languages for the first release (for example, English and Hindi/Hinglish after evaluation).
- [ ] Define exact supported actions: property search, lead create/update, appointment availability, appointment booking, human handoff and callback capture.
- [ ] Define what the AI must not do: invent prices or availability, provide legal/loan/investment advice, promise an uncommitted site visit, or claim an action succeeded before the backend confirms it.
- [ ] Separate implemented features from planned features in the UI, README and case study.
- [ ] Keep outbound campaigns, full WhatsApp inbox, multi-agent orchestration, arbitrary workflow scripting and additional verticals out of the first release.
- [ ] Create a demo disclaimer stating that demo properties, phone numbers and customer records are synthetic where applicable.

**Hiring signal:** A narrow problem solved end-to-end is stronger than a broad list of unfinished AI features.

---

## 2. Product experience checklist

### Caller experience

- [ ] Incoming call reaches the correct business/tenant.
- [ ] Agent gives the client-approved greeting and required disclosure.
- [ ] Agent identifies whether the caller is buying, renting, or asking another supported question.
- [ ] Agent collects only the fields necessary for the caller's intent.
- [ ] Agent confirms speech-recognition-sensitive values such as phone number, budget, location, bedroom count and appointment time.
- [ ] Agent searches live, tenant-scoped property inventory.
- [ ] Agent explains no more than a useful number of matching properties (initially up to three).
- [ ] Agent clearly communicates when the data is missing, stale or needs staff confirmation.
- [ ] Agent creates or updates a lead only with the information actually obtained and permitted.
- [ ] Agent checks real availability before booking.
- [ ] Agent confirms a booking only after the booking service returns a confirmed result.
- [ ] Caller can request a human at any point in the conversation.
- [ ] If human transfer fails, agent offers the configured callback fallback and records it.
- [ ] Caller can decline to provide contact information and still receive general information where possible.
- [ ] Caller interruption, silence, noise, disconnect and model/tool failures have defined recovery behavior.

### Client workspace

- [ ] Dashboard shows current calls, call outcomes, leads and appointments.
- [ ] Call record links transcript/summary and tool events where permitted.
- [ ] Lead details include source call, intent, customer requirements, qualification outcome and follow-up status.
- [ ] Appointment view distinguishes requested, held, confirmed, rescheduled, cancelled and failed bookings.
- [ ] Property inventory displays source and last-verified timestamp for sensitive facts.
- [ ] CRM sync failures are visible rather than silently shown as success.
- [ ] User roles prevent sales staff from accessing settings or records they are not authorized to see.
- [ ] Empty, loading, error and permission-denied states are designed.
- [ ] Mobile layouts work for the core client tasks.

### Internal operator workspace

- [ ] Operator can provision/suspend a tenant.
- [ ] Operator can configure phone routing, language, voice, business rules and escalation contacts.
- [ ] Operator can validate inventory and integration connections.
- [ ] Operator can test the workflow before publishing.
- [ ] Published workflow versions are immutable and calls record which version they used.
- [ ] Operator can roll back to a previously validated workflow version.
- [ ] Operator can inspect failed calls and provider health without exposing secrets.

---

## 3. Engineering quality and repository hygiene

### Repository basics

- [ ] Public/private repository decision made deliberately.
- [ ] Repository description states the problem and core stack.
- [ ] Add a useful `README.md` with overview, architecture, quick start, configuration, testing and deployment.
- [ ] Add `LICENSE` only after choosing the intended license. Do not imply an open-source license if the code is proprietary.
- [ ] Add `.gitignore` for build output, dependencies, local files, test recordings and secrets.
- [ ] Add `.env.example` with names and safe placeholders only.
- [ ] Confirm `.env`, private keys, provider tokens, customer data and call recordings are not committed.
- [ ] Add `CONTRIBUTING.md` if external contributions are welcome.
- [ ] Add `SECURITY.md` with a responsible disclosure contact/process if publishing the repository.
- [ ] Add a clear `docs/` directory.
- [ ] Add architecture diagrams as source files (Mermaid or editable diagram source) as well as exported images if useful.
- [ ] Add `CHANGELOG.md`.
- [ ] Keep commits focused and messages understandable.
- [ ] Remove dead code, temporary debug logs, unused dependencies and generated files from commits.

### Code quality

- [ ] TypeScript strict mode enabled.
- [ ] Linting and formatting are repeatable locally and in CI.
- [ ] Type check runs in CI.
- [ ] Unit and integration tests run in CI.
- [ ] Production build runs in CI.
- [ ] API request/response contracts are validated (for example, Zod schemas).
- [ ] Errors have stable codes and useful safe messages.
- [ ] Logs are structured and redact phone numbers, credentials, tokens and other sensitive fields.
- [ ] All asynchronous work has explicit timeout, retry and cancellation behavior where appropriate.
- [ ] Dependencies are pinned by lockfile.
- [ ] Dependency update process exists (Dependabot or Renovate).
- [ ] Secret scanning and code-security scanning are enabled where available.

### API and data contracts

- [ ] Publish OpenAPI documentation for the HTTP API.
- [ ] Version external API routes, for example `/api/v1/...`.
- [ ] Define stable internal event contracts for call lifecycle events.
- [ ] Validate webhook signatures and timestamps.
- [ ] Make webhook processing idempotent.
- [ ] Document pagination, filtering, rate limits and error responses.
- [ ] Define database migration and rollback strategy.
- [ ] Add indexes based on real query paths, not speculation.
- [ ] Record schema changes and compatibility notes.

---

## 4. Versioning and release management

Use **Semantic Versioning** for published application releases:

- `MAJOR` — incompatible public API or configuration changes.
- `MINOR` — backward-compatible functionality.
- `PATCH` — backward-compatible fixes.

Suggested initial status:

| Milestone | Example version | Meaning |
|---|---|---|
| First developer prototype | `0.1.0` | Basic call can reach a demo agent; not production-ready |
| End-to-end demo | `0.2.0` | Search, lead capture and a sandbox booking journey work |
| First pilot candidate | `0.5.0` | Security, failure handling and acceptance tests substantially complete |
| First production release | `1.0.0` | Only after the production acceptance criteria are met |

Checklist:

- [ ] Add one app version source of truth (for example, root `package.json`).
- [ ] Display version and build/commit SHA in an internal diagnostics page.
- [ ] Tag releases in Git as `v0.1.0`, `v0.2.0`, etc.
- [ ] Generate release notes from a reviewed changelog.
- [ ] Record the Git SHA, workflow version, prompt version, model versions and deployment environment for every benchmark.
- [ ] Pin container images to immutable tags or digests in production.
- [ ] Store database migration version with each deployment.
- [ ] Define a rollback procedure for application releases and workflow releases separately.
- [ ] Do not use `latest` as the only production image tag.
- [ ] Document breaking changes and upgrade instructions.

---

## 5. CI/CD and deployment checklist

### Environments

- [ ] Local development environment.
- [ ] Automated test environment.
- [ ] Staging environment with synthetic data and test numbers.
- [ ] Production/demo environment separated from staging.
- [ ] Customer-specific runtime environment separated from other clients as designed.
- [ ] Separate environment variables and secrets for every environment.

### Pipeline

- [ ] Pull request runs lint, type check, tests and production build.
- [ ] Main-branch merge deploys to staging.
- [ ] Production deployment requires an approved release/tag.
- [ ] Database migrations run in a controlled deployment step.
- [ ] Deployment runs a post-deploy health check.
- [ ] Failed health check blocks promotion or triggers rollback.
- [ ] Deployment records commit SHA and release version.
- [ ] Infrastructure changes are version-controlled.
- [ ] Deployment secrets are stored in the hosting provider's secret manager, not repository files.
- [ ] A written rollback procedure is tested.

### Production operations

- [ ] `/health` verifies process health.
- [ ] `/ready` verifies readiness and required dependencies.
- [ ] Database backup schedule configured.
- [ ] Backup retention policy documented.
- [ ] Restore from backup tested; a backup that has never been restored is not proven.
- [ ] Disk, memory, CPU and active-call capacity monitored.
- [ ] Alerting configured for service down, high error rate, queue backlog, provider failures and exhausted usage limits.
- [ ] Call failure and provider failure runbooks written.
- [ ] Incident log and post-incident review template available.
- [ ] Customer support escalation and maintenance window documented.
- [ ] Uptime monitoring configured for public endpoints.

### Voice runtime deployment

- [ ] Demo uses LiveKit Cloud as planned; no self-hosted SFU is required for the first demo.
- [ ] Paid customer deployment uses the agreed dedicated self-hosted voice runtime only after validation.
- [ ] SIP provider, number provisioning, inbound routing and human transfer are tested with real phone calls.
- [ ] LiveKit server and SIP ports/firewall rules match the selected deployment configuration.
- [ ] SIP/RTP traffic is not incorrectly routed through the normal HTTP reverse proxy.
- [ ] Tested concurrent-call limit is recorded per hardware profile.
- [ ] Tenant call limits and provider concurrency limits are enforced.
- [ ] Model/API usage and telephony usage are attributable to a tenant and call.
- [ ] Fallback route exists for failed AI calls or unavailable human transfer.

---

## 6. Domain, HTTPS and application security

- [ ] Custom subdomain registered in the hosting platform.
- [ ] DNS target copied from the actual hosting provider's custom-domain configuration.
- [ ] HTTPS works on the canonical hostname.
- [ ] Redirect rules enforce HTTPS and the chosen canonical hostname.
- [ ] HSTS enabled after confirming all required hostnames support HTTPS.
- [ ] Security headers configured (CSP, frame restrictions, content type and referrer policy) with an app-tested policy.
- [ ] Admin and app routes require authentication.
- [ ] Staging and internal diagnostics are not publicly indexable.
- [ ] Rate limiting applied to authentication, public demo and expensive API endpoints.
- [ ] Abuse controls and per-tenant cost/concurrency caps exist.
- [ ] Provider credentials are encrypted at rest and only exposed to the service that needs them.
- [ ] No credentials, transcripts or private customer data appear in public logs or client-side bundles.
- [ ] CORS permits only intended origins.
- [ ] CSRF protections applied where cookie-based sessions require them.
- [ ] Authentication and role/permission checks are tested.
- [ ] Cross-tenant access tests pass for properties, leads, calls, transcripts, recordings, integrations and storage.
- [ ] Webhook endpoints validate authenticity and prevent replay/duplicate side effects.
- [ ] Data retention and deletion behavior is documented.
- [ ] Recording disclosure/consent policy is approved for the launch jurisdiction before recording real customer calls.

---

## 7. AI voice quality and reliability checklist

### Speech and conversation

- [ ] Test English, Hindi and Hinglish on real phone audio.
- [ ] Test multiple accents, speaking speeds, background noise and low signal quality.
- [ ] Test numbers, dates, prices, area names, addresses and phone numbers explicitly.
- [ ] Test barge-in/interruption and cancelled TTS playback.
- [ ] Test silence and no-transcript conditions.
- [ ] Test caller changing location, budget, property type or intent mid-call.
- [ ] Test callers asking for a human immediately.
- [ ] Test long calls and maximum call duration.
- [ ] Test caller hangs up during an LLM request or tool call.
- [ ] Confirm the agent does not speak internal prompts, tool schemas or secrets.

### Grounding and tool safety

- [ ] Property price, status and availability come from structured authoritative data.
- [ ] Property records include source and `last_verified_at`.
- [ ] Descriptive documents are treated as untrusted context, not system instructions.
- [ ] The model can only call approved tools.
- [ ] Backend validates tenant, permissions, input schema and business constraints before executing a tool.
- [ ] High-impact or ambiguous actions require confirmation.
- [ ] Tool calls have timeouts and bounded retries.
- [ ] Side-effecting calls use idempotency keys or reconciliation.
- [ ] Appointment booking prevents concurrent double booking.
- [ ] CRM sync runs asynchronously from a durable outbox/queue.
- [ ] A CRM outage cannot lose a locally persisted lead.
- [ ] Tool result is checked before the agent claims success.

### Evaluation and benchmarking

- [ ] Maintain a versioned golden dataset of call scenarios.
- [ ] Include normal calls, noisy audio, ambiguous values, failed tools, booking races, provider outages and security cases.
- [ ] Measure intent accuracy and field extraction accuracy.
- [ ] Measure property fact accuracy against ground truth.
- [ ] Measure lead completeness and booking correctness.
- [ ] Measure handoff success and fallback success.
- [ ] Measure first-audio latency and stage-level p50/p95/p99 latency.
- [ ] Measure STT, LLM, TTS, telephony and infrastructure costs separately.
- [ ] Run load tests with real SIP + STT + LLM + TTS, not only synthetic media or an isolated SFU.
- [ ] Publish test methodology and environment alongside results.
- [ ] Do not publish a benchmark number unless its model/provider version, test set, date, hardware and method are recorded.

---

## 8. Testing checklist — minimum evidence before publishing

### Automated tests

- [ ] Unit tests for property filters, lead qualification and workflow state transitions.
- [ ] Unit tests for input validation and tool permissions.
- [ ] Integration tests for PostgreSQL transactions and migrations.
- [ ] Integration tests for provider adapters.
- [ ] API tests for auth, RBAC, tenant isolation and validation.
- [ ] End-to-end test for inbound call → property search → lead saved.
- [ ] End-to-end test for inbound call → slot check → confirmed booking.
- [ ] Test that simultaneous booking attempts produce only one confirmed booking.
- [ ] Test CRM failure and later retry.
- [ ] Test provider timeout and safe fallback.
- [ ] Test duplicate webhook delivery.
- [ ] Test cross-tenant ID substitution and object access.
- [ ] Test prompt injection in property descriptions/documents.
- [ ] Test that secrets are not included in logs or browser bundles.

### Manual acceptance

- [ ] Complete at least 10 representative end-to-end calls without a developer manually fixing the database between calls.
- [ ] Record known limitations and reproduce them.
- [ ] Run calls from a normal mobile network, not only a local browser test.
- [ ] Verify call transcript, lead, appointment and call outcome agree with the actual events.
- [ ] Ask another person to use the demo without verbal coaching.
- [ ] Verify the README instructions work on a clean machine.
- [ ] Verify rollback and restore instructions are usable by someone other than the author where practical.

---

## 9. SEO checklist — Google Search and discovery

SEO work should focus on the **public case study and public product page**, not the authenticated dashboard or API.

### Page structure and content

- [ ] Publish a unique page at `sultanx.dev/projects/real-estate-voice-ai`.
- [ ] Include a descriptive title tag and one clear H1.
- [ ] Explain the business problem, target user and outcome.
- [ ] Explain the exact call workflow from phone call to lead/booking/handoff.
- [ ] Describe the architecture with a real diagram.
- [ ] List the technologies actually used, not technologies merely planned.
- [ ] Explain one or two difficult engineering problems and how they were solved.
- [ ] Include evaluation methodology and actual results only when measured.
- [ ] Include a live demo link and a short demo video.
- [ ] Include links to the public repository and technical documentation where appropriate.
- [ ] Include a clear author/ownership section.
- [ ] Link to this project from the portfolio homepage and relevant project index.
- [ ] Add descriptive image alt text and meaningful link labels.
- [ ] Ensure public page text is present in crawlable HTML; do not hide all important information behind client-only interactions.
- [ ] Ensure the page returns HTTP 200 and is not blocked from crawling.

### Metadata and indexability

- [ ] Unique `<title>` for the project page.
- [ ] Useful meta description; write for humans, not keyword density.
- [ ] Canonical URL points to the intended public URL.
- [ ] Open Graph title, description and image set.
- [ ] Social preview card tested on LinkedIn/X/WhatsApp where possible.
- [ ] `robots.txt` is available at the host root.
- [ ] `sitemap.xml` includes only canonical, public, indexable URLs.
- [ ] Remove staging, preview and duplicate URLs from the sitemap.
- [ ] Protect private dashboard routes with authentication; `noindex` is an additional safeguard, not a security control.
- [ ] Add `noindex` to staging, internal app pages and pages that should not appear in search.
- [ ] Check canonical, robots directives and HTTP response headers after deployment.
- [ ] Validate structured data using Google's Rich Results Test where applicable.

### Google Search Console

- [ ] Add the **Domain property** `sultanx.dev` in Google Search Console.
- [ ] Verify ownership with the DNS TXT record Google provides.
- [ ] Keep the verification record in DNS.
- [ ] Optionally add a URL-prefix property for `https://realestate.sultanx.dev/` if separate reporting is useful.
- [ ] Submit the sitemap URL from the canonical host.
- [ ] Inspect the project case-study URL.
- [ ] Request indexing once the page is complete and publicly accessible.
- [ ] Check Page Indexing and URL Inspection for crawl/indexing issues.
- [ ] Check Search Performance for queries, impressions, clicks and CTR over time.
- [ ] Review Core Web Vitals once enough real-user data exists.
- [ ] Do not assume that submission or a request for indexing guarantees indexing or ranking.

A verified Search Console Domain property covers the root domain and its subdomains across protocols, so `sultanx.dev` can cover the `realestate` subdomain as well. You can add narrower URL-prefix properties if you want separate reporting.

### Other search engines

- [ ] Add the site to Bing Webmaster Tools.
- [ ] Verify ownership and submit the sitemap.
- [ ] Consider IndexNow for supported participating search engines when public URLs are added, changed or removed.
- [ ] Check page rendering and indexing in Bing URL Inspection.

### Keyword strategy — focus on intent, not a keyword dump

Use one primary search intent per page. Potential phrases for the case study include:

- Real estate AI voice agent
- AI receptionist for real estate
- Voice AI for property enquiries
- LiveKit voice agent with Node.js
- Hindi voice AI agent
- Real-time voice agent architecture
- AI property lead qualification
- Voice AI site-visit booking

Do not insert all phrases unnaturally. Put relevant wording in the title, H1, headings, image alt text where accurate, and body copy where it genuinely describes the project.

---

## 10. GEO / AEO checklist — generative search and answer engines

**Important:** GEO is not a guaranteed ranking technique. Google's current guidance says the foundational SEO requirements remain the basis for its generative search features; there is no special markup required, and `llms.txt` is not a Google Search ranking/indexing requirement. Focus on useful, original, crawlable information rather than GEO hacks.

- [ ] Describe the project in a consistent, factual sentence across portfolio, README and public demo.
- [ ] State who built it and what was personally implemented.
- [ ] Explain the system architecture in plain language and in a technical diagram.
- [ ] Add a concise FAQ with factual answers (supported languages, call flow, data handling, integrations, deployment model and current limitations).
- [ ] Publish original engineering explanations: for example, structured SQL vs vector retrieval, idempotent appointment booking, LiveKit/SIP call routing, and safe human handoff.
- [ ] Include first-hand benchmark results with methodology when available.
- [ ] Cite official provider documentation when explaining provider-specific behavior.
- [ ] Use descriptive headings and semantic HTML.
- [ ] Ensure important information is publicly crawlable without signing in.
- [ ] Keep the public claims consistent with the live implementation and repository.
- [ ] Keep author and project identity unambiguous.
- [ ] Update documentation when the stack, supported models or features change.
- [ ] Do not mass-generate near-duplicate location pages or generic AI articles.
- [ ] Do not buy fake citations, fake reviews or fake backlinks.
- [ ] Do not claim an AI assistant recommends or cites your project unless you have actually observed that.
- [ ] `llms.txt` may be published as an optional convenience for systems that choose to read it, but do not treat it as a Google ranking lever or substitute for crawlable content.

### Suggested public FAQ

1. What problem does the Real Estate Voice AI solve?
2. How does an inbound phone call reach the agent?
3. How does the agent retrieve property information without inventing facts?
4. How are leads and site visits saved?
5. What happens when the AI is uncertain or a person requests a human?
6. Which languages and telephony providers have actually been tested?
7. What happens if the CRM or model API is unavailable?
8. Is the demo production-ready, and what are its known limitations?

---

## 11. Analytics and observability checklist

### Product analytics

- [ ] Track public case-study page visits and demo clicks using a privacy-appropriate analytics solution.
- [ ] Track demo starts and completion without collecting unnecessary personal information.
- [ ] Track call outcomes: completed, caller hang-up, failed, handoff, callback.
- [ ] Track usable leads and qualified leads separately.
- [ ] Track site visits requested and confirmed separately.
- [ ] Track cost per connected minute and cost per qualified lead.
- [ ] Define event names and properties before building dashboards.

### Engineering observability

- [ ] Add OpenTelemetry traces across API, voice session and tools.
- [ ] Add structured logs with correlation IDs (`tenant_id`, `deployment_id`, `call_id`, `workflow_version`, `tool_invocation_id`).
- [ ] Add error reporting (for example, Sentry).
- [ ] Add metrics for active calls, provider latency, tool latency, errors, queue depth and resource use.
- [ ] Add alerts for failed calls, provider outage, queue backlog, disk pressure and usage-limit breaches.
- [ ] Redact caller PII and credentials from logs and traces.
- [ ] Document how to investigate a failed call from call ID to provider request IDs.

---

## 12. Portfolio and resume presentation for startup / remote engineering roles

The aim is not to make the project look large. The aim is to prove that you can identify a real problem, design a robust system, ship it, operate it and explain the trade-offs.

### Public project page

- [ ] One-sentence summary at the top.
- [ ] 60–120 second demo video showing an actual phone call.
- [ ] Live demo URL with a safe, isolated sandbox.
- [ ] Architecture diagram: PSTN/SIP → LiveKit → Voice Agent → Tool Gateway → PostgreSQL/CRM/Calendar.
- [ ] Short call sequence diagram.
- [ ] Technology stack with links to official docs.
- [ ] “My contribution” section identifying what you designed and implemented.
- [ ] “Engineering challenges” section with 3–5 concrete decisions.
- [ ] “Reliability and security” section covering idempotency, tenant isolation, privacy, retries and handoff.
- [ ] “Evaluation” section with measured results and test method.
- [ ] “Trade-offs and limitations” section. Do not hide unfinished or provider-limited areas.
- [ ] Links to GitHub, README, API docs and demo.
- [ ] Screenshots of dashboard, calls, lead details and monitoring (use synthetic data).

### Evidence that strong product engineering teams value

- [ ] A working deployed product, not only a Figma design or architecture slide.
- [ ] Clear ownership boundaries: what you personally built versus third-party services.
- [ ] A clean repository and reproducible local setup.
- [ ] CI checks and automated tests.
- [ ] Real failure handling and recovery paths.
- [ ] Security and privacy decisions documented.
- [ ] Performance and quality measured with reproducible methodology.
- [ ] A clear explanation of what you deliberately did not build.
- [ ] Evidence of iteration based on test calls or real user feedback.
- [ ] If there are pilot users, describe their role and feedback accurately; do not invent customers or traction.

### Resume project entry template

Use only facts you can demonstrate. Replace bracketed fields with measured results:

**Real Estate Voice AI — TypeScript, Node.js, LiveKit, Sarvam, PostgreSQL, Redis**

- Built an inbound voice AI receptionist that [verified implemented workflow], using LiveKit for real-time call handling and Sarvam speech/model services.
- Designed a tenant-scoped business tool layer for property search, lead capture and [site-visit booking / human handoff — include only completed features], with server-side validation and idempotent side effects.
- Implemented [actual failure-handling features] and validated them with [number] automated scenarios and [number] concurrent calls under [hardware/provider setup].
- Deployed [demo/pilot/production] at [URL] with [monitoring/CI/CD/backup details that are actually implemented].

Do not use vanity bullets like “used 20+ technologies” or unsupported claims such as “99.99% uptime”, “zero hallucinations” or “handles thousands of calls”. Hiring managers will ask how you measured them.

### Interview preparation from this project

Be prepared to whiteboard and defend:

- Inbound SIP routing and how a phone number resolves to a tenant.
- Why the voice runtime is separate from the control-plane API.
- Why structured SQL is the source of truth for property prices/status while vector search is for descriptive knowledge.
- How you stop the agent from inventing inventory data.
- How tool calls are authorized and validated.
- How idempotency protects lead creation and appointment booking.
- How two callers attempting the same slot are handled.
- How CRM sync survives outages.
- How you isolate tenant data in the database, cache, object storage and background jobs.
- How you measure first-audio latency and identify the slow stage.
- How you load-test real SIP + STT + LLM + TTS rather than just the media server.
- Why you chose LiveKit Cloud for the demo and when self-hosting becomes justified.
- What Sarvam/LiveKit Node.js integration constraints you encountered and how you validated your adapter approach.
- What you would change at 10, 100 and 1,000 client deployments.

---

## 13. GitHub repository and project documentation pack

Recommended repository content:

```text
real-estate-voice-ai/
├── apps/
│   ├── api/
│   ├── voice-agent/
│   ├── web/
│   └── worker/
├── packages/
│   ├── database/
│   ├── contracts/
│   ├── auth/
│   ├── agent-config/
│   ├── property-retrieval/
│   ├── tool-runtime/
│   ├── telephony/
│   ├── integrations/
│   └── observability/
├── infra/
│   ├── docker/
│   ├── livekit/
│   ├── monitoring/
│   └── deployment/
├── docs/
│   ├── PRD.md
│   ├── TECH_STACK.md
│   ├── HLD.md
│   ├── architecture-decisions/
│   ├── database-design.md
│   ├── api-specification.md
│   ├── call-lifecycle.md
│   ├── threat-model.md
│   ├── reliability-runbook.md
│   ├── deployment-runbook.md
│   └── benchmark-report.md
├── tests/
│   ├── unit/
│   ├── integration/
│   ├── e2e/
│   ├── security/
│   ├── voice/
│   ├── evaluations/
│   └── load/
├── benchmarks/
│   ├── datasets/
│   ├── scenarios/
│   └── results/
├── .github/
│   └── workflows/
├── .env.example
├── CHANGELOG.md
├── README.md
└── package.json
```

This is a target structure, not a requirement to create empty folders. Add folders when their code or documentation exists.

### Documentation checklist

- [ ] `README.md` — overview, demo, features, architecture, local setup, environment variables, testing and limitations.
- [ ] `PRD.md` — product requirements.
- [ ] `TECH_STACK.md` — selected technologies and reasons.
- [ ] `HLD.md` — system components and data flows.
- [ ] `database-design.md` — ERD, constraints, tenancy and indexes.
- [ ] `api-specification.md` — endpoints, schemas and error contracts.
- [ ] `call-lifecycle.md` — lifecycle states and event flow.
- [ ] `threat-model.md` — assets, trust boundaries, threats and mitigations.
- [ ] `deployment-runbook.md` — deploy, verify, rollback and restore.
- [ ] `reliability-runbook.md` — provider outage, queue backlog and call failure handling.
- [ ] `benchmark-report.md` — test environment, methodology and measured results.
- [ ] Architecture Decision Records (ADRs) for decisions with meaningful trade-offs.

---

## 14. Recommended build order

### P0 — Before sharing the project publicly

- [ ] End-to-end inbound call works.
- [ ] Inventory lookup returns verified data.
- [ ] Lead is saved durably.
- [ ] Booking works or the demo clearly labels booking as not yet implemented.
- [ ] Human handoff or callback fallback is demonstrated.
- [ ] Demo uses synthetic customer/property data.
- [ ] Public repository has no secrets or private customer data.
- [ ] CI passes.
- [ ] README and architecture diagram are accurate.
- [ ] App is deployed on HTTPS.
- [ ] Demo limitations are visible.
- [ ] Portfolio case study is published.

### P1 — Before calling it a production pilot

- [ ] Tenant isolation suite passes.
- [ ] Appointment race/idempotency tests pass.
- [ ] Recording and privacy policy approved.
- [ ] Real SIP failure/recovery tests pass.
- [ ] Backup restore tested.
- [ ] Monitoring, alerts and runbooks are active.
- [ ] Load test defines a measured concurrency limit.
- [ ] Cost per connected minute and per completed task measured.
- [ ] Client acceptance test signed off.

### P2 — After the first pilot proves value

- [ ] Add another CRM/calendar connector only when a customer requires it.
- [ ] Improve self-service client settings.
- [ ] Add WhatsApp follow-up with explicit consent and approved templates.
- [ ] Add additional language/voice variants after evaluation.
- [ ] Improve operator automation and client provisioning.
- [ ] Test a second business vertical only after the real-estate workflow is repeatable.
- [ ] Consider shared runtime deployments for lower-volume customers if cost and isolation requirements justify it.

---

## 15. Final release gate

Do not announce a release as production-ready until every applicable P0/P1 item is completed and verified.

| Gate | Required evidence | Status |
|---|---|---|
| Product | End-to-end real-estate enquiry workflow | [ ] |
| AI quality | Golden test results and reviewed audio calls | [ ] |
| Data integrity | Durable lead writes and booking idempotency | [ ] |
| Security | Tenant isolation, secret handling and RBAC tests | [ ] |
| Telephony | Real SIP inbound and handoff tests | [ ] |
| Operations | Monitoring, alerts, backups and restore test | [ ] |
| Delivery | CI/CD, release tag and rollback runbook | [ ] |
| Public presence | HTTPS demo, portfolio case study and README | [ ] |
| SEO | Search Console property, sitemap and indexability check | [ ] |
| Hiring evidence | Demo video, architecture, measured results and clear ownership | [ ] |

---

## 16. Official references

### Search and SEO

- [Google Search Essentials](https://developers.google.com/search/docs/essentials)
- [Google Search technical requirements](https://developers.google.com/search/docs/essentials/technical)
- [Add a Domain property in Search Console](https://support.google.com/webmasters/answer/34592)
- [Verify site ownership with DNS](https://support.google.com/webmasters/answer/9008080)
- [Build and submit a sitemap](https://developers.google.com/search/docs/crawling-indexing/sitemaps/build-sitemap)
- [Ask Google to recrawl a URL](https://developers.google.com/search/docs/crawling-indexing/ask-google-to-recrawl)
- [Google's guidance for generative AI features in Search](https://developers.google.com/search/docs/fundamentals/ai-optimization-guide)
- [Google guidance on generative AI content](https://developers.google.com/search/docs/fundamentals/using-gen-ai-content)
- [Google spam policies](https://developers.google.com/search/docs/essentials/spam-policies)
- [Core Web Vitals](https://developers.google.com/search/docs/appearance/core-web-vitals)
- [SoftwareApplication structured data](https://developers.google.com/search/docs/appearance/structured-data/software-app)
- [Bing URL submission and IndexNow](https://www.bing.com/webmasters/help/URL-Submission-62f2860b)

### DNS and deployment

- [Cloudflare: Manage subdomains](https://developers.cloudflare.com/fundamentals/manage-domains/manage-subdomains/)
- [Cloudflare: Proxy status](https://developers.cloudflare.com/dns/proxy-status/)
- [Cloudflare: Proxy limitations](https://developers.cloudflare.com/dns/proxy-status/limitations/)

---

## 17. Source and claim policy for this project

- Distinguish **implemented**, **tested**, **deployed**, **pilot-tested** and **planned** capabilities.
- Distinguish a successful demo from a production service with real customers.
- Cite vendor documentation for provider capabilities and configuration.
- Publish performance figures only with reproducible benchmark details.
- Use synthetic data in public demos unless you have explicit permission to publish customer data.
- Never invent client logos, testimonials, usage numbers, revenue, uptime or conversion improvements.
- Keep public statements synchronized with the actual deployed release.

**The goal is not to check every box for appearance. The goal is to build a system whose quality can be inspected, tested and defended in an engineering interview.**
