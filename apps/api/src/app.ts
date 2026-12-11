import express, { type Express, type NextFunction, type Request, type Response } from "express";
import { validateWorkflowDefinition } from "@real-estate-voice-ai/agent-config";
import { assertTenantAccess, AuthorizationError, type AuthActor, type UserRole } from "@real-estate-voice-ai/auth";
import { getApiContractCatalog } from "@real-estate-voice-ai/contracts";
import { SYNTHETIC_DEMO_PROPERTIES } from "@real-estate-voice-ai/database";
import { verifyWebhookSignature, WebhookDeduplicator } from "@real-estate-voice-ai/integrations";
import { createLogger } from "@real-estate-voice-ai/observability";
import {
  createInMemoryToolStore,
  TenantToolGateway,
  ToolRuntimeError,
  type TenantToolStore
} from "@real-estate-voice-ai/tool-runtime";

export interface ApiAppOptions {
  store?: TenantToolStore;
  webhookSecret?: string;
}

const VALID_ROLES = new Set<UserRole>([
  "owner_admin",
  "manager",
  "sales_agent",
  "read_only",
  "service_operator",
  "platform_admin"
]);

function extractActor(req: Request): AuthActor | null {
  const userId = req.header("x-user-id");
  const role = req.header("x-user-role") as UserRole | undefined;
  const tenantId = req.header("x-tenant-id") ?? null;

  if (!userId || !role || !VALID_ROLES.has(role)) {
    return null;
  }
  return { userId, role, tenantId };
}

export function createApiApp(options: ApiAppOptions = {}): Express {
  const app = express();
  const logger = createLogger("control-plane-api");
  const store = options.store ?? createInMemoryToolStore(SYNTHETIC_DEMO_PROPERTIES);
  const webhookSecret = options.webhookSecret ?? process.env.CRM_WEBHOOK_SECRET ?? "dev-webhook-secret";
  const deduplicator = new WebhookDeduplicator();

  app.use(
    express.json({
      limit: "256kb",
      verify: (req, _res, buf) => {
        (req as Request & { rawBody?: string }).rawBody = buf.toString("utf8");
      }
    })
  );

  app.use((req: Request, res: Response, next: NextFunction) => {
    logger.info("http_request", { method: req.method, path: req.path });
    res.setHeader("X-Content-Type-Options", "nosniff");
    res.setHeader("X-Frame-Options", "DENY");
    next();
  });

  app.get("/health", (_req, res) => {
    res.status(200).json({
      status: "ok",
      service: "control-plane-api",
      version: "0.1.0",
      timestamp: new Date().toISOString()
    });
  });

  app.get("/ready", (_req, res) => {
    res.status(200).json({
      status: "ready",
      checks: { store: "ok" }
    });
  });

  app.get("/api/v1/openapi.json", (_req, res) => {
    res.status(200).json(getApiContractCatalog());
  });

  app.get("/api/v1/properties", (req, res, next) => {
    try {
      const actor = extractActor(req);
      const targetTenantId = String(req.query.tenantId ?? actor?.tenantId ?? "");
      if (!actor || !targetTenantId) {
        return res.status(401).json({ code: "unauthorized", message: "Authentication required" });
      }
      assertTenantAccess(actor, targetTenantId, "properties:read");
      const gateway = new TenantToolGateway(targetTenantId, store);
      const result = gateway.searchProperties({
        intent: req.query.intent === "rent" ? "rent" : req.query.intent === "buy" ? "buy" : undefined,
        area: typeof req.query.area === "string" ? req.query.area : undefined,
        bhk: req.query.bhk ? Number(req.query.bhk) : undefined,
        maxBudgetInr: req.query.maxBudgetInr ? Number(req.query.maxBudgetInr) : undefined
      });
      return res.status(200).json(result);
    } catch (error) {
      return next(error);
    }
  });

  app.get("/api/v1/leads", (req, res, next) => {
    try {
      const actor = extractActor(req);
      const targetTenantId = String(req.query.tenantId ?? actor?.tenantId ?? "");
      if (!actor || !targetTenantId) {
        return res.status(401).json({ code: "unauthorized", message: "Authentication required" });
      }
      assertTenantAccess(actor, targetTenantId, "leads:read");
      const tenantLeads = store.leads.filter((lead) => lead.tenantId === targetTenantId);
      return res.status(200).json({ items: tenantLeads });
    } catch (error) {
      return next(error);
    }
  });

  app.post("/api/v1/leads", (req, res, next) => {
    try {
      const actor = extractActor(req);
      const targetTenantId = String(req.body?.tenantId ?? actor?.tenantId ?? "");
      if (!actor || !targetTenantId) {
        return res.status(401).json({ code: "unauthorized", message: "Authentication required" });
      }
      assertTenantAccess(actor, targetTenantId, "leads:write");
      const gateway = new TenantToolGateway(targetTenantId, store);
      const result = gateway.createOrUpdateLead({
        payload: req.body?.payload,
        idempotencyKey: req.body?.idempotencyKey
      });
      return res.status(result.deduplicated ? 200 : 201).json(result);
    } catch (error) {
      return next(error);
    }
  });

  app.get("/api/v1/appointments", (req, res, next) => {
    try {
      const actor = extractActor(req);
      const targetTenantId = String(req.query.tenantId ?? actor?.tenantId ?? "");
      if (!actor || !targetTenantId) {
        return res.status(401).json({ code: "unauthorized", message: "Authentication required" });
      }
      assertTenantAccess(actor, targetTenantId, "appointments:read");
      const items = store.appointments.filter((appt) => appt.tenantId === targetTenantId);
      return res.status(200).json({ items });
    } catch (error) {
      return next(error);
    }
  });

  app.post("/api/v1/appointments", (req, res, next) => {
    try {
      const actor = extractActor(req);
      const targetTenantId = String(req.body?.tenantId ?? actor?.tenantId ?? "");
      if (!actor || !targetTenantId) {
        return res.status(401).json({ code: "unauthorized", message: "Authentication required" });
      }
      assertTenantAccess(actor, targetTenantId, "appointments:write");
      const gateway = new TenantToolGateway(targetTenantId, store);
      const result = gateway.bookSiteVisit({
        leadId: req.body?.leadId,
        propertyId: req.body?.propertyId,
        slotStartIso: req.body?.slotStartIso,
        timezone: req.body?.timezone,
        idempotencyKey: req.body?.idempotencyKey
      });
      return res.status(result.deduplicated ? 200 : 201).json(result);
    } catch (error) {
      return next(error);
    }
  });

  app.post("/api/v1/deployments/:deploymentId/publish", (req, res, next) => {
    try {
      const actor = extractActor(req);
      const targetTenantId = String(req.body?.tenantId ?? "");
      if (!actor || !targetTenantId) {
        return res.status(401).json({ code: "unauthorized", message: "Authentication required" });
      }
      assertTenantAccess(actor, targetTenantId, "workflow:publish");
      const validation = validateWorkflowDefinition(req.body?.workflow);
      if (!validation.valid) {
        return res.status(400).json({
          code: "validation_error",
          message: validation.errors.join("; ")
        });
      }
      return res.status(200).json({
        published: true,
        deploymentId: req.params.deploymentId,
        tenantId: targetTenantId,
        version: req.body.workflow.version
      });
    } catch (error) {
      return next(error);
    }
  });

  app.post("/api/v1/webhooks/crm", (req, res) => {
    const rawBody = (req as Request & { rawBody?: string }).rawBody ?? JSON.stringify(req.body ?? {});
    const signatureHex = req.header("x-webhook-signature") ?? "";
    const timestampHeader = req.header("x-webhook-timestamp") ?? "";
    const tenantId = req.header("x-tenant-id") ?? "";
    const eventId = String(req.body?.eventId ?? "");

    if (!tenantId || !eventId) {
      return res.status(400).json({ code: "validation_error", message: "Missing tenantId or eventId" });
    }

    const validSig = verifyWebhookSignature({
      rawBody,
      signatureHex,
      timestampHeader,
      secret: webhookSecret
    });
    if (!validSig) {
      return res.status(401).json({ code: "unauthorized", message: "Invalid webhook signature" });
    }

    const isNew = deduplicator.markIfNew(tenantId, eventId);
    return res.status(202).json({
      accepted: true,
      deduplicated: !isNew,
      eventId
    });
  });

  app.use((err: unknown, _req: Request, res: Response, _next: NextFunction) => {
    if (err instanceof AuthorizationError) {
      return res.status(403).json({ code: "forbidden", message: err.message });
    }
    if (err instanceof ToolRuntimeError) {
      const status =
        err.code === "validation_error"
          ? 400
          : err.code === "not_found"
            ? 404
            : err.code === "conflict"
              ? 409
              : 403;
      return res.status(status).json({ code: err.code, message: err.message });
    }
    logger.error("unhandled_api_error", {
      error: err instanceof Error ? err.message : "unknown_error"
    });
    return res.status(500).json({ code: "internal_error", message: "Internal server error" });
  });

  return app;
}
