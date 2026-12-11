import { randomUUID } from "node:crypto";
import express, { type Express, type NextFunction, type Request, type Response } from "express";
import { validateWorkflowDefinition } from "@orbitai/agent-config";
import { assertTenantAccess, AuthorizationError, type AuthActor, type UserRole } from "@orbitai/auth";
import { getApiContractCatalog, PropertyRecordSchema, type PropertyRecord } from "@orbitai/contracts";
import { SYNTHETIC_DEMO_PROPERTIES } from "@orbitai/database";
import { verifyWebhookSignature, WebhookDeduplicator } from "@orbitai/integrations";
import { createLogger } from "@orbitai/observability";
import {
  createInMemoryToolStore,
  TenantToolGateway,
  ToolRuntimeError,
  type TenantToolStore
} from "@orbitai/tool-runtime";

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

function parseCsvRows(csvText: string): Array<Record<string, string>> {
  const lines = csvText
    .split(/\r?\n/)
    .map((line) => line.trim())
    .filter((line) => line.length > 0);
  if (lines.length < 2) return [];

  const headerLine = lines[0];
  if (!headerLine) return [];
  const headers = headerLine.split(",").map((h) => h.trim());
  const rows: Array<Record<string, string>> = [];

  for (let i = 1; i < lines.length; i += 1) {
    const line = lines[i];
    if (!line) continue;
    const cells = line.split(",").map((c) => c.trim());
    const row: Record<string, string> = {};
    for (let j = 0; j < headers.length; j += 1) {
      const key = headers[j];
      if (key) row[key] = cells[j] ?? "";
    }
    rows.push(row);
  }
  return rows;
}

export function createApiApp(options: ApiAppOptions = {}): Express {
  const app = express();
  const logger = createLogger("control-plane-api");
  const store = options.store ?? createInMemoryToolStore(SYNTHETIC_DEMO_PROPERTIES);
  const webhookSecret = options.webhookSecret ?? process.env.CRM_WEBHOOK_SECRET ?? "dev-webhook-secret";
  const deduplicator = new WebhookDeduplicator();
  const deploymentHistory = new Map<string, string[]>();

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
      version: "0.2.0",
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

  app.post("/api/v1/properties/import", (req, res, next) => {
    try {
      const actor = extractActor(req);
      const targetTenantId = String(req.body?.tenantId ?? actor?.tenantId ?? "");
      if (!actor || !targetTenantId) {
        return res.status(401).json({ code: "unauthorized", message: "Authentication required" });
      }
      assertTenantAccess(actor, targetTenantId, "properties:write");

      const csvText = String(req.body?.csv ?? "");
      const dryRun = Boolean(req.body?.dryRun);
      const rawRows = parseCsvRows(csvText);
      const validRecords: PropertyRecord[] = [];
      const rowErrors: Array<{ row: number; error: string }> = [];

      rawRows.forEach((raw, idx) => {
        const parsed = PropertyRecordSchema.safeParse({
          id: raw.id || `prop_${randomUUID()}`,
          tenantId: targetTenantId,
          title: raw.title,
          city: raw.city,
          area: raw.area,
          propertyType: raw.propertyType || "apartment",
          intent: raw.intent || "buy",
          bhk: raw.bhk ? Number(raw.bhk) : null,
          priceInr: raw.priceInr ? Number(raw.priceInr) : null,
          currency: "INR",
          areaSqFt: raw.areaSqFt ? Number(raw.areaSqFt) : null,
          readiness: raw.readiness || "unknown",
          availabilityStatus: raw.availabilityStatus || "available",
          lastVerifiedAt: raw.lastVerifiedAt || new Date().toISOString(),
          source: "csv_import"
        });

        if (!parsed.success) {
          rowErrors.push({
            row: idx + 2,
            error: parsed.error.issues.map((issue) => `${issue.path.join(".")}: ${issue.message}`).join("; ")
          });
        } else {
          validRecords.push(parsed.data);
        }
      });

      if (!dryRun && validRecords.length > 0) {
        for (const rec of validRecords) {
          const existingIdx = store.properties.findIndex(
            (p) => p.id === rec.id && p.tenantId === targetTenantId
          );
          if (existingIdx >= 0) {
            store.properties[existingIdx] = rec;
          } else {
            store.properties.push(rec);
          }
        }
      }

      return res.status(200).json({
        dryRun,
        importedCount: dryRun ? 0 : validRecords.length,
        validCount: validRecords.length,
        errorCount: rowErrors.length,
        errors: rowErrors
      });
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

  app.get("/api/v1/callbacks", (req, res, next) => {
    try {
      const actor = extractActor(req);
      const targetTenantId = String(req.query.tenantId ?? actor?.tenantId ?? "");
      if (!actor || !targetTenantId) {
        return res.status(401).json({ code: "unauthorized", message: "Authentication required" });
      }
      assertTenantAccess(actor, targetTenantId, "calls:read");
      const items = store.callbacks.filter((cb) => cb.tenantId === targetTenantId);
      return res.status(200).json({ items });
    } catch (error) {
      return next(error);
    }
  });

  app.get("/api/v1/usage", (req, res, next) => {
    try {
      const actor = extractActor(req);
      const targetTenantId = String(req.query.tenantId ?? actor?.tenantId ?? "");
      if (!actor || !targetTenantId) {
        return res.status(401).json({ code: "unauthorized", message: "Authentication required" });
      }
      assertTenantAccess(actor, targetTenantId, "usage:read");
      return res.status(200).json({
        tenantId: targetTenantId,
        plan: "launch",
        includedMinutes: 1000,
        usedMinutes: 0,
        overageRateInr: 5.5
      });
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

      const key = `${targetTenantId}:${req.params.deploymentId}`;
      const versions = deploymentHistory.get(key) ?? [];
      versions.push(String(req.body.workflow.version));
      deploymentHistory.set(key, versions);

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

  app.post("/api/v1/deployments/:deploymentId/rollback", (req, res, next) => {
    try {
      const actor = extractActor(req);
      const targetTenantId = String(req.body?.tenantId ?? "");
      if (!actor || !targetTenantId) {
        return res.status(401).json({ code: "unauthorized", message: "Authentication required" });
      }
      assertTenantAccess(actor, targetTenantId, "workflow:publish");
      const key = `${targetTenantId}:${req.params.deploymentId}`;
      const versions = deploymentHistory.get(key) ?? [];
      if (versions.length < 2) {
        return res.status(409).json({
          code: "conflict",
          message: "No previous published workflow version available for rollback"
        });
      }
      versions.pop();
      const restoredVersion = versions[versions.length - 1];
      return res.status(200).json({
        rolledBack: true,
        deploymentId: req.params.deploymentId,
        restoredVersion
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
