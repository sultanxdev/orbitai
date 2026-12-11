import {
  pgTable,
  text,
  integer,
  bigint,
  boolean,
  timestamp,
  jsonb,
  uniqueIndex,
  index
} from "drizzle-orm/pg-core";

export const tenants = pgTable("tenants", {
  id: text("id").primaryKey(),
  name: text("name").notNull(),
  status: text("status").notNull().default("active"),
  timezone: text("timezone").notNull().default("Asia/Kolkata"),
  plan: text("plan").notNull().default("launch"),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow()
});

export const deployments = pgTable(
  "deployments",
  {
    id: text("id").primaryKey(),
    tenantId: text("tenant_id")
      .notNull()
      .references(() => tenants.id, { onDelete: "cascade" }),
    environment: text("environment").notNull(),
    runtimeMode: text("runtime_mode").notNull().default("livekit_cloud"),
    activeWorkflowVersionId: text("active_workflow_version_id"),
    status: text("status").notNull().default("active"),
    updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow()
  },
  (table) => [index("deployments_tenant_idx").on(table.tenantId)]
);

export const phoneNumbers = pgTable(
  "phone_numbers",
  {
    id: text("id").primaryKey(),
    tenantId: text("tenant_id")
      .notNull()
      .references(() => tenants.id, { onDelete: "cascade" }),
    deploymentId: text("deployment_id")
      .notNull()
      .references(() => deployments.id, { onDelete: "cascade" }),
    e164Number: text("e164_number").notNull(),
    provider: text("provider").notNull(),
    active: boolean("active").notNull().default(true)
  },
  (table) => [uniqueIndex("phone_numbers_e164_uidx").on(table.e164Number)]
);

export const workflowVersions = pgTable(
  "workflow_versions",
  {
    id: text("id").primaryKey(),
    tenantId: text("tenant_id")
      .notNull()
      .references(() => tenants.id, { onDelete: "cascade" }),
    version: text("version").notNull(),
    definitionJson: jsonb("definition_json").notNull(),
    publishedAt: timestamp("published_at", { withTimezone: true }).notNull().defaultNow()
  },
  (table) => [uniqueIndex("workflow_versions_tenant_ver_uidx").on(table.tenantId, table.version)]
);

export const properties = pgTable(
  "properties",
  {
    id: text("id").primaryKey(),
    tenantId: text("tenant_id")
      .notNull()
      .references(() => tenants.id, { onDelete: "cascade" }),
    title: text("title").notNull(),
    city: text("city").notNull(),
    area: text("area").notNull(),
    propertyType: text("property_type").notNull(),
    intent: text("intent").notNull(),
    bhk: integer("bhk"),
    priceInr: bigint("price_inr", { mode: "number" }),
    currency: text("currency").notNull().default("INR"),
    areaSqFt: integer("area_sq_ft"),
    readiness: text("readiness").notNull().default("unknown"),
    availabilityStatus: text("availability_status").notNull().default("available"),
    source: text("source").notNull(),
    lastVerifiedAt: timestamp("last_verified_at", { withTimezone: true }).notNull()
  },
  (table) => [
    index("properties_tenant_search_idx").on(
      table.tenantId,
      table.intent,
      table.city,
      table.availabilityStatus
    )
  ]
);

export const leads = pgTable(
  "leads",
  {
    id: text("id").primaryKey(),
    tenantId: text("tenant_id")
      .notNull()
      .references(() => tenants.id, { onDelete: "cascade" }),
    callId: text("call_id").notNull(),
    idempotencyKey: text("idempotency_key").notNull(),
    intent: text("intent").notNull(),
    status: text("status").notNull().default("new"),
    name: text("name"),
    phone: text("phone"),
    preferredLocation: text("preferred_location"),
    budgetInr: bigint("budget_inr", { mode: "number" }),
    bhk: integer("bhk"),
    consentGiven: boolean("consent_given").notNull().default(true),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow()
  },
  (table) => [
    uniqueIndex("leads_tenant_idem_uidx").on(table.tenantId, table.idempotencyKey),
    index("leads_tenant_phone_idx").on(table.tenantId, table.phone)
  ]
);

export const appointments = pgTable(
  "appointments",
  {
    id: text("id").primaryKey(),
    tenantId: text("tenant_id")
      .notNull()
      .references(() => tenants.id, { onDelete: "cascade" }),
    leadId: text("lead_id")
      .notNull()
      .references(() => leads.id, { onDelete: "cascade" }),
    propertyId: text("property_id")
      .notNull()
      .references(() => properties.id, { onDelete: "cascade" }),
    slotStartIso: text("slot_start_iso").notNull(),
    timezone: text("timezone").notNull().default("Asia/Kolkata"),
    status: text("status").notNull().default("confirmed"),
    idempotencyKey: text("idempotency_key").notNull(),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow()
  },
  (table) => [
    // Prevents concurrent double-booking of the same property slot within a tenant
    uniqueIndex("appointments_tenant_prop_slot_uidx").on(
      table.tenantId,
      table.propertyId,
      table.slotStartIso
    ),
    uniqueIndex("appointments_tenant_idem_uidx").on(table.tenantId, table.idempotencyKey)
  ]
);

export const callSessions = pgTable(
  "call_sessions",
  {
    id: text("id").primaryKey(),
    tenantId: text("tenant_id")
      .notNull()
      .references(() => tenants.id, { onDelete: "cascade" }),
    deploymentId: text("deployment_id").notNull(),
    workflowVersion: text("workflow_version").notNull(),
    providerCallId: text("provider_call_id").notNull(),
    roomName: text("room_name").notNull(),
    state: text("state").notNull(),
    startedAt: timestamp("started_at", { withTimezone: true }).notNull().defaultNow(),
    endedAt: timestamp("ended_at", { withTimezone: true })
  },
  (table) => [index("call_sessions_tenant_idx").on(table.tenantId, table.startedAt)]
);

export const integrationJobs = pgTable(
  "integration_jobs",
  {
    id: text("id").primaryKey(),
    tenantId: text("tenant_id")
      .notNull()
      .references(() => tenants.id, { onDelete: "cascade" }),
    eventKey: text("event_key").notNull(),
    target: text("target").notNull(),
    payloadJson: jsonb("payload_json").notNull(),
    status: text("status").notNull().default("pending"),
    retryCount: integer("retry_count").notNull().default(0),
    nextRetryAt: timestamp("next_retry_at", { withTimezone: true }).notNull().defaultNow(),
    lastError: text("last_error")
  },
  (table) => [uniqueIndex("integration_jobs_tenant_event_uidx").on(table.tenantId, table.eventKey)]
);

export const auditEvents = pgTable(
  "audit_events",
  {
    id: text("id").primaryKey(),
    tenantId: text("tenant_id").notNull(),
    actorId: text("actor_id").notNull(),
    action: text("action").notNull(),
    target: text("target").notNull(),
    metadataJson: jsonb("metadata_json").notNull(),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow()
  },
  (table) => [index("audit_events_tenant_idx").on(table.tenantId, table.createdAt)]
);

export const callbackTasks = pgTable(
  "callback_tasks",
  {
    id: text("id").primaryKey(),
    tenantId: text("tenant_id")
      .notNull()
      .references(() => tenants.id, { onDelete: "cascade" }),
    callId: text("call_id").notNull(),
    leadId: text("lead_id"),
    preferredTime: text("preferred_time"),
    reason: text("reason").notNull(),
    status: text("status").notNull().default("open"),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow()
  },
  (table) => [index("callback_tasks_tenant_idx").on(table.tenantId, table.status)]
);

export const toolExecutions = pgTable(
  "tool_executions",
  {
    id: text("id").primaryKey(),
    tenantId: text("tenant_id")
      .notNull()
      .references(() => tenants.id, { onDelete: "cascade" }),
    callId: text("call_id").notNull(),
    toolName: text("tool_name").notNull(),
    invocationId: text("invocation_id").notNull(),
    idempotencyKey: text("idempotency_key"),
    status: text("status").notNull(),
    latencyMs: integer("latency_ms").notNull().default(0),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow()
  },
  (table) => [index("tool_executions_call_idx").on(table.tenantId, table.callId)]
);

export const handoffEvents = pgTable(
  "handoff_events",
  {
    id: text("id").primaryKey(),
    tenantId: text("tenant_id")
      .notNull()
      .references(() => tenants.id, { onDelete: "cascade" }),
    callId: text("call_id").notNull(),
    reason: text("reason").notNull(),
    targetNumber: text("target_number"),
    status: text("status").notNull(),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow()
  },
  (table) => [index("handoff_events_tenant_idx").on(table.tenantId, table.callId)]
);

export const usageRecords = pgTable(
  "usage_records",
  {
    id: text("id").primaryKey(),
    tenantId: text("tenant_id")
      .notNull()
      .references(() => tenants.id, { onDelete: "cascade" }),
    callId: text("call_id").notNull(),
    connectedSeconds: integer("connected_seconds").notNull(),
    billableMinutes: integer("billable_minutes").notNull(),
    estimatedCostInr: integer("estimated_cost_inr_paise").notNull(),
    ratingSource: text("rating_source").notNull().default("platform_meter"),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow()
  },
  (table) => [
    uniqueIndex("usage_records_tenant_call_uidx").on(table.tenantId, table.callId)
  ]
);

export const knowledgeDocuments = pgTable(
  "knowledge_documents",
  {
    id: text("id").primaryKey(),
    tenantId: text("tenant_id")
      .notNull()
      .references(() => tenants.id, { onDelete: "cascade" }),
    title: text("title").notNull(),
    source: text("source").notNull(),
    contentText: text("content_text").notNull(),
    status: text("status").notNull().default("active"),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow()
  },
  (table) => [index("knowledge_documents_tenant_idx").on(table.tenantId, table.status)]
);
