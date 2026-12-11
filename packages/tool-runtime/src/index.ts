import { randomUUID } from "node:crypto";
import {
  AvailabilityQuerySchema,
  BookSiteVisitInputSchema,
  CallbackTaskInputSchema,
  CreateOrUpdateLeadInputSchema,
  HumanHandoffInputSchema,
  PropertySearchCriteriaSchema,
  type AppointmentStatus,
  type LeadStatus,
  type PropertyRecord
} from "@real-estate-voice-ai/contracts";
import { searchVerifiedProperties } from "@real-estate-voice-ai/property-retrieval";

export interface StoredLead {
  id: string;
  tenantId: string;
  idempotencyKey: string;
  callId: string;
  intent: string;
  status: LeadStatus;
  name?: string;
  phone?: string;
  preferredLocation?: string;
  budgetInr?: number;
  bhk?: number;
  consentGiven: boolean;
  createdAt: string;
}

export interface StoredAppointment {
  id: string;
  tenantId: string;
  leadId: string;
  propertyId: string;
  slotStartIso: string;
  timezone: string;
  status: AppointmentStatus;
  idempotencyKey: string;
  createdAt: string;
}

export interface StoredCallbackTask {
  id: string;
  tenantId: string;
  callId: string;
  leadId?: string;
  preferredTime?: string;
  reason: string;
  status: "open" | "completed";
  createdAt: string;
}

export class ToolRuntimeError extends Error {
  constructor(
    public readonly code:
      | "validation_error"
      | "not_found"
      | "conflict"
      | "unauthorized",
    message: string
  ) {
    super(message);
    this.name = "ToolRuntimeError";
  }
}

export interface TenantToolStore {
  properties: PropertyRecord[];
  leads: StoredLead[];
  appointments: StoredAppointment[];
  callbacks: StoredCallbackTask[];
  availableSlotsByProperty: Record<string, string[]>;
}

export function createInMemoryToolStore(seedProperties: readonly PropertyRecord[] = []): TenantToolStore {
  const availableSlotsByProperty: Record<string, string[]> = {};
  for (const prop of seedProperties) {
    availableSlotsByProperty[prop.id] = [
      "2026-12-13T05:30:00.000Z",
      "2026-12-13T10:30:00.000Z",
      "2026-12-14T05:30:00.000Z"
    ];
  }

  return {
    properties: [...seedProperties],
    leads: [],
    appointments: [],
    callbacks: [],
    availableSlotsByProperty
  };
}

/**
 * Tenant-scoped, idempotent voice tool gateway.
 * The server-derived tenantId is bound at construction time and cannot be overridden by model arguments.
 */
export class TenantToolGateway {
  constructor(
    private readonly tenantId: string,
    private readonly store: TenantToolStore
  ) {}

  searchProperties(rawInput: unknown) {
    const parsed = PropertySearchCriteriaSchema.safeParse(rawInput);
    if (!parsed.success) {
      throw new ToolRuntimeError("validation_error", parsed.error.message);
    }
    return searchVerifiedProperties(this.store.properties, this.tenantId, parsed.data);
  }

  getProperty(propertyId: string) {
    const match = this.store.properties.find(
      (prop) => prop.id === propertyId && prop.tenantId === this.tenantId
    );
    if (!match) {
      throw new ToolRuntimeError("not_found", "Property not found for tenant");
    }
    return match;
  }

  createOrUpdateLead(rawInput: unknown): { lead: StoredLead; deduplicated: boolean } {
    const parsed = CreateOrUpdateLeadInputSchema.safeParse(rawInput);
    if (!parsed.success) {
      throw new ToolRuntimeError("validation_error", parsed.error.message);
    }

    const { payload, idempotencyKey } = parsed.data;
    const existing = this.store.leads.find(
      (lead) => lead.tenantId === this.tenantId && lead.idempotencyKey === idempotencyKey
    );
    if (existing) {
      return { lead: existing, deduplicated: true };
    }

    const qualificationMet = Boolean(payload.preferredLocation && (payload.budgetInr || payload.phone));
    const lead: StoredLead = {
      id: `lead_${randomUUID()}`,
      tenantId: this.tenantId,
      idempotencyKey,
      callId: payload.callId,
      intent: payload.intent,
      status: qualificationMet ? "qualified" : "new",
      name: payload.name,
      phone: payload.phone,
      preferredLocation: payload.preferredLocation,
      budgetInr: payload.budgetInr,
      bhk: payload.bhk,
      consentGiven: payload.consentGiven,
      createdAt: new Date().toISOString()
    };

    this.store.leads.push(lead);
    return { lead, deduplicated: false };
  }

  getAvailableSlots(rawInput: unknown): { propertyId: string; timezone: string; slots: string[] } {
    const parsed = AvailabilityQuerySchema.safeParse(rawInput);
    if (!parsed.success) {
      throw new ToolRuntimeError("validation_error", parsed.error.message);
    }

    const prop = this.getProperty(parsed.data.propertyId);
    const configured = this.store.availableSlotsByProperty[prop.id] ?? [];
    const booked = new Set(
      this.store.appointments
        .filter(
          (appt) =>
            appt.tenantId === this.tenantId &&
            appt.propertyId === prop.id &&
            appt.status === "confirmed"
        )
        .map((appt) => appt.slotStartIso)
    );

    const startMs = Date.parse(parsed.data.dateRangeStart);
    const endMs = Date.parse(parsed.data.dateRangeEnd);

    const openSlots = configured.filter((slot) => {
      if (booked.has(slot)) return false;
      const ms = Date.parse(slot);
      return ms >= startMs && ms <= endMs;
    });

    return {
      propertyId: prop.id,
      timezone: parsed.data.timezone,
      slots: openSlots
    };
  }

  bookSiteVisit(rawInput: unknown): { appointment: StoredAppointment; deduplicated: boolean } {
    const parsed = BookSiteVisitInputSchema.safeParse(rawInput);
    if (!parsed.success) {
      throw new ToolRuntimeError("validation_error", parsed.error.message);
    }

    const { leadId, propertyId, slotStartIso, timezone, idempotencyKey } = parsed.data;

    const existingByIdem = this.store.appointments.find(
      (appt) => appt.tenantId === this.tenantId && appt.idempotencyKey === idempotencyKey
    );
    if (existingByIdem) {
      return { appointment: existingByIdem, deduplicated: true };
    }

    const lead = this.store.leads.find((l) => l.id === leadId && l.tenantId === this.tenantId);
    if (!lead) {
      throw new ToolRuntimeError("not_found", "Lead not found for tenant");
    }

    const property = this.getProperty(propertyId);
    if (property.availabilityStatus !== "available") {
      throw new ToolRuntimeError("conflict", "Property is no longer available for booking");
    }

    const allowedSlots = this.store.availableSlotsByProperty[propertyId] ?? [];
    if (!allowedSlots.includes(slotStartIso)) {
      throw new ToolRuntimeError("conflict", "Requested slot is not in available calendar slots");
    }

    const slotConflict = this.store.appointments.find(
      (appt) =>
        appt.tenantId === this.tenantId &&
        appt.propertyId === propertyId &&
        appt.slotStartIso === slotStartIso &&
        appt.status === "confirmed"
    );
    if (slotConflict) {
      throw new ToolRuntimeError("conflict", "Requested slot is already booked");
    }

    const appointment: StoredAppointment = {
      id: `appt_${randomUUID()}`,
      tenantId: this.tenantId,
      leadId,
      propertyId,
      slotStartIso,
      timezone,
      status: "confirmed",
      idempotencyKey,
      createdAt: new Date().toISOString()
    };

    this.store.appointments.push(appointment);
    lead.status = "visit_booked";
    return { appointment, deduplicated: false };
  }

  requestHumanHandoff(rawInput: unknown) {
    const parsed = HumanHandoffInputSchema.safeParse(rawInput);
    if (!parsed.success) {
      throw new ToolRuntimeError("validation_error", parsed.error.message);
    }
    return {
      status: parsed.data.targetNumber ? ("initiated" as const) : ("fallback_required" as const),
      tenantId: this.tenantId,
      ...parsed.data
    };
  }

  createCallbackTask(rawInput: unknown): StoredCallbackTask {
    const parsed = CallbackTaskInputSchema.safeParse(rawInput);
    if (!parsed.success) {
      throw new ToolRuntimeError("validation_error", parsed.error.message);
    }

    const task: StoredCallbackTask = {
      id: `cb_${randomUUID()}`,
      tenantId: this.tenantId,
      callId: parsed.data.callId,
      leadId: parsed.data.leadId,
      preferredTime: parsed.data.preferredTime,
      reason: parsed.data.reason,
      status: "open",
      createdAt: new Date().toISOString()
    };
    this.store.callbacks.push(task);
    return task;
  }
}
