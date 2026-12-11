import { createHmac } from "node:crypto";
import { describe, expect, it } from "vitest";
import {
  DEFAULT_REAL_ESTATE_WORKFLOW_V1,
  validateWorkflowDefinition
} from "../../packages/agent-config/src/index.js";
import { assertTenantAccess, AuthorizationError } from "../../packages/auth/src/index.js";
import { SYNTHETIC_DEMO_PROPERTIES } from "../../packages/database/src/index.js";
import {
  dispatchOutboxJob,
  verifyWebhookSignature,
  WebhookDeduplicator
} from "../../packages/integrations/src/index.js";
import { createLogger, redactLogPayload } from "../../packages/observability/src/index.js";
import { searchVerifiedProperties } from "../../packages/property-retrieval/src/index.js";
import { resolveDidToTenant } from "../../packages/telephony/src/index.js";
import {
  createInMemoryToolStore,
  TenantToolGateway,
  ToolRuntimeError
} from "../../packages/tool-runtime/src/index.js";

describe("Domain safety and tenant isolation", () => {
  it("denies cross-tenant resource access for client users", () => {
    expect(() =>
      assertTenantAccess(
        { userId: "user_1", tenantId: "tenant_a", role: "owner_admin" },
        "tenant_b",
        "leads:read"
      )
    ).toThrow(AuthorizationError);
  });

  it("excludes sold properties and flags stale records during structured search", () => {
    const now = Date.parse("2026-12-12T00:00:00Z");
    const result = searchVerifiedProperties(
      [
        ...SYNTHETIC_DEMO_PROPERTIES,
        {
          id: "prop_sold",
          tenantId: "tenant_demo_ggn",
          title: "Sold Unit",
          city: "Gurgaon",
          area: "Sohna Road",
          propertyType: "apartment",
          intent: "buy",
          bhk: 3,
          priceInr: 10_000_000,
          currency: "INR",
          areaSqFt: 1500,
          readiness: "ready_to_move",
          availabilityStatus: "sold",
          lastVerifiedAt: "2026-12-11T00:00:00Z",
          source: "csv"
        },
        {
          id: "prop_stale",
          tenantId: "tenant_demo_ggn",
          title: "Stale Unit",
          city: "Gurgaon",
          area: "Sohna Road",
          propertyType: "apartment",
          intent: "buy",
          bhk: 3,
          priceInr: 10_500_000,
          currency: "INR",
          areaSqFt: 1500,
          readiness: "ready_to_move",
          availabilityStatus: "available",
          lastVerifiedAt: "2026-10-01T00:00:00Z",
          source: "csv"
        }
      ],
      "tenant_demo_ggn",
      { intent: "buy", area: "Sohna Road", bhk: 3, limit: 3 },
      { nowMs: now }
    );

    expect(result.matches.some((m) => m.id === "prop_sold")).toBe(false);
    const stale = result.matches.find((m) => m.id === "prop_stale");
    expect(stale?.staleWarning).toBe(true);
    expect(stale?.priceConfirmationRequired).toBe(true);
  });

  it("prevents concurrent double-booking and preserves idempotent retries", () => {
    const store = createInMemoryToolStore(SYNTHETIC_DEMO_PROPERTIES);
    const gateway = new TenantToolGateway("tenant_demo_ggn", store);

    const lead1 = gateway.createOrUpdateLead({
      idempotencyKey: "lead-idem-0001",
      payload: {
        callId: "call_1",
        intent: "buy",
        preferredLocation: "Sohna Road",
        budgetInr: 12_000_000
      }
    });
    const lead1Retry = gateway.createOrUpdateLead({
      idempotencyKey: "lead-idem-0001",
      payload: {
        callId: "call_1",
        intent: "buy",
        preferredLocation: "Sohna Road",
        budgetInr: 12_000_000
      }
    });
    expect(lead1Retry.deduplicated).toBe(true);
    expect(lead1Retry.lead.id).toBe(lead1.lead.id);

    const lead2 = gateway.createOrUpdateLead({
      idempotencyKey: "lead-idem-0002",
      payload: {
        callId: "call_2",
        intent: "buy",
        preferredLocation: "Sohna Road",
        budgetInr: 12_000_000
      }
    });

    const slot = "2026-12-13T05:30:00.000Z";
    const firstBooking = gateway.bookSiteVisit({
      leadId: lead1.lead.id,
      propertyId: "prop_ggn_001",
      slotStartIso: slot,
      timezone: "Asia/Kolkata",
      idempotencyKey: "book-idem-0001"
    });
    expect(firstBooking.appointment.status).toBe("confirmed");

    const retryBooking = gateway.bookSiteVisit({
      leadId: lead1.lead.id,
      propertyId: "prop_ggn_001",
      slotStartIso: slot,
      timezone: "Asia/Kolkata",
      idempotencyKey: "book-idem-0001"
    });
    expect(retryBooking.deduplicated).toBe(true);
    expect(retryBooking.appointment.id).toBe(firstBooking.appointment.id);

    expect(() =>
      gateway.bookSiteVisit({
        leadId: lead2.lead.id,
        propertyId: "prop_ggn_001",
        slotStartIso: slot,
        timezone: "Asia/Kolkata",
        idempotencyKey: "book-idem-0002"
      })
    ).toThrow(ToolRuntimeError);
  });

  it("validates default workflow and rejects unsafe script patterns", () => {
    expect(validateWorkflowDefinition(DEFAULT_REAL_ESTATE_WORKFLOW_V1).valid).toBe(true);

    const unsafe = structuredClone(DEFAULT_REAL_ESTATE_WORKFLOW_V1);
    const first = unsafe.nodes[0];
    if (first && first.type === "message") {
      first.template = "eval(process.env.SECRET)";
    }
    const validation = validateWorkflowDefinition(unsafe);
    expect(validation.valid).toBe(false);
  });

  it("redacts phone numbers and secret fields in structured logs", () => {
    const lines: string[] = [];
    const logger = createLogger("test-svc", { tenantId: "t1" }, (line) => lines.push(line));
    logger.info("caller_event", {
      phone: "+919876543210",
      apiKey: "sk-secret-123",
      note: "Caller number 9876543210 confirmed"
    });

    const parsed = JSON.parse(lines[0] ?? "{}") as Record<string, unknown>;
    expect(parsed.phone).toBe("[REDACTED_PHONE]");
    expect(parsed.apiKey).toBe("[REDACTED_SECRET]");
    expect(String(parsed.note)).not.toContain("9876543210");
    expect(redactLogPayload({ token: "abc" })).toEqual({ token: "[REDACTED_SECRET]" });
  });

  it("verifies HMAC webhook signatures, deduplicates events, and handles outbox retries", async () => {
    const rawBody = JSON.stringify({ eventId: "evt_101", status: "ok" });
    const ts = String(Math.floor(Date.now() / 1000));
    const secret = "test-secret";
    const sig = createHmac("sha256", secret).update(`${ts}.${rawBody}`).digest("hex");

    expect(
      verifyWebhookSignature({
        rawBody,
        signatureHex: sig,
        timestampHeader: ts,
        secret
      })
    ).toBe(true);

    expect(
      verifyWebhookSignature({
        rawBody,
        signatureHex: sig,
        timestampHeader: "1000",
        secret
      })
    ).toBe(false);

    const dedup = new WebhookDeduplicator();
    expect(dedup.markIfNew("tenant_a", "evt_101")).toBe(true);
    expect(dedup.markIfNew("tenant_a", "evt_101")).toBe(false);

    const retried = await dispatchOutboxJob(
      {
        id: "job_1",
        tenantId: "tenant_a",
        eventKey: "evt_101",
        target: "crm",
        payload: {},
        status: "pending",
        retryCount: 0,
        maxRetries: 3,
        nextRetryAtMs: 0
      },
      async () => {
        throw new Error("CRM timeout");
      },
      1000
    );
    expect(retried.status).toBe("pending");
    expect(retried.retryCount).toBe(1);
    expect(retried.nextRetryAtMs).toBe(2000);
  });

  it("rejects unknown or suspended DIDs safely", () => {
    const routes = [
      {
        e164Number: "+911240000001",
        tenantId: "t1",
        deploymentId: "d1",
        active: true,
        tenantStatus: "active" as const
      },
      {
        e164Number: "+911240000002",
        tenantId: "t2",
        deploymentId: "d2",
        active: true,
        tenantStatus: "suspended" as const
      }
    ];

    expect(resolveDidToTenant(routes, "+91 124 000 0001").resolved).toBe(true);
    expect(resolveDidToTenant(routes, "+911240000002")).toEqual({
      resolved: false,
      reason: "tenant_suspended"
    });
    expect(resolveDidToTenant(routes, "+919999999999")).toEqual({
      resolved: false,
      reason: "unknown_did"
    });
  });
});
