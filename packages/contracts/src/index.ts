import { z } from "zod";

export const CallIntentSchema = z.enum([
  "buy",
  "rent",
  "property_info",
  "existing_appointment",
  "human_request",
  "callback_request"
]);
export type CallIntent = z.infer<typeof CallIntentSchema>;

export const PropertyTypeSchema = z.enum(["apartment", "house", "plot", "commercial"]);
export type PropertyType = z.infer<typeof PropertyTypeSchema>;

export const PropertyAvailabilitySchema = z.enum(["available", "reserved", "sold", "inactive"]);
export type PropertyAvailability = z.infer<typeof PropertyAvailabilitySchema>;

export const PropertyReadinessSchema = z.enum(["ready_to_move", "under_construction", "unknown"]);
export type PropertyReadiness = z.infer<typeof PropertyReadinessSchema>;

export const PropertyRecordSchema = z.object({
  id: z.string().min(1),
  tenantId: z.string().min(1),
  title: z.string().min(1),
  city: z.string().min(1),
  area: z.string().min(1),
  propertyType: PropertyTypeSchema,
  intent: z.enum(["buy", "rent"]),
  bhk: z.number().int().positive().nullable(),
  priceInr: z.number().nonnegative().nullable(),
  currency: z.literal("INR").default("INR"),
  areaSqFt: z.number().positive().nullable(),
  readiness: PropertyReadinessSchema,
  availabilityStatus: PropertyAvailabilitySchema,
  lastVerifiedAt: z.string().datetime(),
  source: z.string().min(1)
});
export type PropertyRecord = z.infer<typeof PropertyRecordSchema>;

export const PropertySearchCriteriaSchema = z.object({
  intent: z.enum(["buy", "rent"]).optional(),
  city: z.string().min(1).max(80).optional(),
  area: z.string().min(1).max(120).optional(),
  propertyType: PropertyTypeSchema.optional(),
  bhk: z.number().int().min(1).max(10).optional(),
  maxBudgetInr: z.number().positive().optional(),
  readiness: PropertyReadinessSchema.optional(),
  limit: z.number().int().min(1).max(3).default(3)
});
export type PropertySearchCriteria = z.infer<typeof PropertySearchCriteriaSchema>;

export const LeadStatusSchema = z.enum([
  "new",
  "qualified",
  "unqualified",
  "assigned",
  "contacted",
  "visit_booked",
  "closed",
  "archived"
]);
export type LeadStatus = z.infer<typeof LeadStatusSchema>;

export const LeadPayloadSchema = z.object({
  callId: z.string().min(1),
  intent: CallIntentSchema,
  name: z.string().min(1).max(120).optional(),
  phone: z.string().min(7).max(20).optional(),
  preferredLocation: z.string().min(1).max(120).optional(),
  budgetInr: z.number().positive().optional(),
  propertyType: PropertyTypeSchema.optional(),
  bhk: z.number().int().min(1).max(10).optional(),
  timeline: z.string().max(120).optional(),
  notes: z.string().max(500).optional(),
  consentGiven: z.boolean().default(true)
});
export type LeadPayload = z.infer<typeof LeadPayloadSchema>;

export const CreateOrUpdateLeadInputSchema = z.object({
  payload: LeadPayloadSchema,
  idempotencyKey: z.string().min(8).max(128)
});
export type CreateOrUpdateLeadInput = z.infer<typeof CreateOrUpdateLeadInputSchema>;

export const AvailabilityQuerySchema = z.object({
  propertyId: z.string().min(1),
  dateRangeStart: z.string().datetime(),
  dateRangeEnd: z.string().datetime(),
  timezone: z.string().min(1).default("Asia/Kolkata")
});
export type AvailabilityQuery = z.infer<typeof AvailabilityQuerySchema>;

export const BookSiteVisitInputSchema = z.object({
  leadId: z.string().min(1),
  propertyId: z.string().min(1),
  slotStartIso: z.string().datetime(),
  timezone: z.string().min(1).default("Asia/Kolkata"),
  idempotencyKey: z.string().min(8).max(128)
});
export type BookSiteVisitInput = z.infer<typeof BookSiteVisitInputSchema>;

export const AppointmentStatusSchema = z.enum([
  "requested",
  "held",
  "confirmed",
  "rescheduled",
  "cancelled",
  "failed"
]);
export type AppointmentStatus = z.infer<typeof AppointmentStatusSchema>;

export const HumanHandoffInputSchema = z.object({
  callId: z.string().min(1),
  leadId: z.string().min(1).optional(),
  reason: z.enum([
    "caller_requested",
    "low_confidence",
    "unsupported_query",
    "complaint",
    "stale_or_missing_data",
    "tool_failure",
    "business_rule"
  ]),
  summary: z.string().min(1).max(1000),
  propertyIdsDiscussed: z.array(z.string()).default([]),
  targetNumber: z.string().min(7).max(20).optional()
});
export type HumanHandoffInput = z.infer<typeof HumanHandoffInputSchema>;

export const CallbackTaskInputSchema = z.object({
  callId: z.string().min(1),
  leadId: z.string().min(1).optional(),
  preferredTime: z.string().max(120).optional(),
  reason: z.string().min(1).max(500)
});
export type CallbackTaskInput = z.infer<typeof CallbackTaskInputSchema>;

export const CallLifecycleStateSchema = z.enum([
  "ringing",
  "accepted",
  "active",
  "handed_off",
  "ended",
  "failed"
]);
export type CallLifecycleState = z.infer<typeof CallLifecycleStateSchema>;

export const CallLifecycleEventSchema = z.object({
  eventId: z.string().min(1),
  tenantId: z.string().min(1),
  deploymentId: z.string().min(1),
  callId: z.string().min(1),
  workflowVersion: z.string().min(1),
  state: CallLifecycleStateSchema,
  timestamp: z.string().datetime(),
  terminationReason: z.string().optional()
});
export type CallLifecycleEvent = z.infer<typeof CallLifecycleEventSchema>;

export const ApiErrorCodeSchema = z.enum([
  "validation_error",
  "not_found",
  "stale_data",
  "unauthorized",
  "forbidden",
  "conflict",
  "rate_limited",
  "timeout",
  "provider_failure",
  "internal_error"
]);
export type ApiErrorCode = z.infer<typeof ApiErrorCodeSchema>;

export const ApiErrorSchema = z.object({
  code: ApiErrorCodeSchema,
  message: z.string().min(1),
  requestId: z.string().optional()
});
export type ApiError = z.infer<typeof ApiErrorSchema>;

export function getApiContractCatalog() {
  return {
    openapi: "3.1.0",
    info: {
      title: "Real Estate Voice AI Control Plane API",
      version: "0.1.0"
    },
    paths: {
      "/health": { get: { summary: "Process liveness check" } },
      "/ready": { get: { summary: "Readiness check for dependencies" } },
      "/api/v1/properties": { get: { summary: "List or filter tenant-scoped property inventory" } },
      "/api/v1/leads": {
        get: { summary: "List tenant-scoped leads" },
        post: { summary: "Create or idempotently update a lead" }
      },
      "/api/v1/appointments": {
        get: { summary: "List tenant-scoped site-visit appointments" },
        post: { summary: "Book a site visit atomically with idempotency key" }
      },
      "/api/v1/calls": { get: { summary: "List tenant-scoped call sessions" } },
      "/api/v1/deployments/{deploymentId}/publish": {
        post: { summary: "Validate and publish an immutable workflow version" }
      },
      "/api/v1/webhooks/crm": {
        post: { summary: "Verify signed CRM webhook and deduplicate by event ID" }
      }
    }
  };
}
