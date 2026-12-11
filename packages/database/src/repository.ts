import { randomUUID } from "node:crypto";
import { and, eq, ilike, lte } from "drizzle-orm";
import type {
  BookSiteVisitInput,
  CallbackTaskInput,
  CreateOrUpdateLeadInput,
  PropertySearchCriteria
} from "@orbitai/contracts";
import type { OrbitDatabase } from "./client.js";
import { appointments, callbackTasks, leads, properties, usageRecords } from "./schema.js";

export class DatabaseConflictError extends Error {
  constructor(message: string) {
    super(message);
    this.name = "DatabaseConflictError";
  }
}

export class DatabaseNotFoundError extends Error {
  constructor(message: string) {
    super(message);
    this.name = "DatabaseNotFoundError";
  }
}

/**
 * Tenant-scoped PostgreSQL repository enforcing atomic double-booking prevention
 * and idempotent lead/appointment writes via unique database constraints.
 */
export class PostgresToolRepository {
  constructor(
    private readonly db: OrbitDatabase,
    private readonly tenantId: string
  ) {}

  async searchProperties(criteria: PropertySearchCriteria) {
    const conditions = [
      eq(properties.tenantId, this.tenantId),
      eq(properties.availabilityStatus, "available")
    ];

    if (criteria.intent) conditions.push(eq(properties.intent, criteria.intent));
    if (criteria.propertyType) conditions.push(eq(properties.propertyType, criteria.propertyType));
    if (criteria.bhk !== undefined) conditions.push(eq(properties.bhk, criteria.bhk));
    if (criteria.readiness) conditions.push(eq(properties.readiness, criteria.readiness));
    if (criteria.city) conditions.push(ilike(properties.city, `%${criteria.city.trim()}%`));
    if (criteria.area) conditions.push(ilike(properties.area, `%${criteria.area.trim()}%`));
    if (criteria.maxBudgetInr !== undefined) {
      conditions.push(lte(properties.priceInr, criteria.maxBudgetInr));
    }

    return this.db
      .select()
      .from(properties)
      .where(and(...conditions))
      .limit(criteria.limit);
  }

  async createOrUpdateLead(input: CreateOrUpdateLeadInput) {
    const existing = await this.db
      .select()
      .from(leads)
      .where(and(eq(leads.tenantId, this.tenantId), eq(leads.idempotencyKey, input.idempotencyKey)))
      .limit(1);

    if (existing[0]) {
      return { lead: existing[0], deduplicated: true };
    }

    const qualificationMet = Boolean(
      input.payload.preferredLocation && (input.payload.budgetInr || input.payload.phone)
    );
    const id = `lead_${randomUUID()}`;

    await this.db
      .insert(leads)
      .values({
        id,
        tenantId: this.tenantId,
        callId: input.payload.callId,
        idempotencyKey: input.idempotencyKey,
        intent: input.payload.intent,
        status: qualificationMet ? "qualified" : "new",
        name: input.payload.name ?? null,
        phone: input.payload.phone ?? null,
        preferredLocation: input.payload.preferredLocation ?? null,
        budgetInr: input.payload.budgetInr ?? null,
        bhk: input.payload.bhk ?? null,
        consentGiven: input.payload.consentGiven
      })
      .onConflictDoNothing();

    const [stored] = await this.db
      .select()
      .from(leads)
      .where(and(eq(leads.tenantId, this.tenantId), eq(leads.idempotencyKey, input.idempotencyKey)))
      .limit(1);

    if (!stored) {
      throw new Error("Failed to persist lead record");
    }

    return { lead: stored, deduplicated: stored.id !== id };
  }

  async bookSiteVisit(input: BookSiteVisitInput) {
    return this.db.transaction(async (tx) => {
      const [existingIdem] = await tx
        .select()
        .from(appointments)
        .where(
          and(
            eq(appointments.tenantId, this.tenantId),
            eq(appointments.idempotencyKey, input.idempotencyKey)
          )
        )
        .limit(1);

      if (existingIdem) {
        return { appointment: existingIdem, deduplicated: true };
      }

      const [lead] = await tx
        .select()
        .from(leads)
        .where(and(eq(leads.id, input.leadId), eq(leads.tenantId, this.tenantId)))
        .limit(1);
      if (!lead) {
        throw new DatabaseNotFoundError("Lead not found for tenant");
      }

      const [property] = await tx
        .select()
        .from(properties)
        .where(and(eq(properties.id, input.propertyId), eq(properties.tenantId, this.tenantId)))
        .limit(1);
      if (!property) {
        throw new DatabaseNotFoundError("Property not found for tenant");
      }
      if (property.availabilityStatus !== "available") {
        throw new DatabaseConflictError("Property is no longer available for booking");
      }

      const [slotTaken] = await tx
        .select()
        .from(appointments)
        .where(
          and(
            eq(appointments.tenantId, this.tenantId),
            eq(appointments.propertyId, input.propertyId),
            eq(appointments.slotStartIso, input.slotStartIso),
            eq(appointments.status, "confirmed")
          )
        )
        .limit(1);
      if (slotTaken) {
        throw new DatabaseConflictError("Requested slot is already booked");
      }

      const id = `appt_${randomUUID()}`;
      const [inserted] = await tx
        .insert(appointments)
        .values({
          id,
          tenantId: this.tenantId,
          leadId: input.leadId,
          propertyId: input.propertyId,
          slotStartIso: input.slotStartIso,
          timezone: input.timezone,
          status: "confirmed",
          idempotencyKey: input.idempotencyKey
        })
        .returning();

      await tx
        .update(leads)
        .set({ status: "visit_booked" })
        .where(and(eq(leads.id, input.leadId), eq(leads.tenantId, this.tenantId)));

      if (!inserted) {
        throw new Error("Failed to insert appointment");
      }

      return { appointment: inserted, deduplicated: false };
    });
  }

  async createCallbackTask(input: CallbackTaskInput) {
    const id = `cb_${randomUUID()}`;
    const [inserted] = await this.db
      .insert(callbackTasks)
      .values({
        id,
        tenantId: this.tenantId,
        callId: input.callId,
        leadId: input.leadId ?? null,
        preferredTime: input.preferredTime ?? null,
        reason: input.reason,
        status: "open"
      })
      .returning();

    return inserted;
  }

  async recordCallUsage(params: {
    callId: string;
    connectedSeconds: number;
    estimatedCostPaise: number;
  }) {
    const billableMinutes = Math.max(1, Math.ceil(params.connectedSeconds / 60));
    await this.db
      .insert(usageRecords)
      .values({
        id: `usage_${randomUUID()}`,
        tenantId: this.tenantId,
        callId: params.callId,
        connectedSeconds: params.connectedSeconds,
        billableMinutes,
        estimatedCostInr: params.estimatedCostPaise
      })
      .onConflictDoNothing();
  }
}
