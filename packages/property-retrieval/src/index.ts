import {
  PropertySearchCriteriaSchema,
  type PropertyRecord,
  type PropertySearchCriteria
} from "@real-estate-voice-ai/contracts";

export interface GroundedPropertyMatch extends PropertyRecord {
  staleWarning: boolean;
  priceConfirmationRequired: boolean;
}

export interface PropertySearchOutcome {
  matches: GroundedPropertyMatch[];
  broadenSuggested: boolean;
}

const DEFAULT_MAX_STALE_DAYS = 14;

/**
 * Authoritative structured inventory search.
 * Enforces tenant isolation, excludes sold/reserved/inactive properties,
 * caps results at 3 per voice turn, and flags stale or unpriced records.
 */
export function searchVerifiedProperties(
  records: readonly PropertyRecord[],
  tenantId: string,
  rawCriteria: PropertySearchCriteria,
  options: { nowMs?: number; maxStaleDays?: number } = {}
): PropertySearchOutcome {
  const criteria = PropertySearchCriteriaSchema.parse(rawCriteria);
  const nowMs = options.nowMs ?? Date.now();
  const maxStaleMs = (options.maxStaleDays ?? DEFAULT_MAX_STALE_DAYS) * 24 * 60 * 60 * 1000;

  const matches: GroundedPropertyMatch[] = [];

  for (const prop of records) {
    if (prop.tenantId !== tenantId) continue;
    if (prop.availabilityStatus !== "available") continue;
    if (criteria.intent && prop.intent !== criteria.intent) continue;
    if (criteria.propertyType && prop.propertyType !== criteria.propertyType) continue;
    if (criteria.bhk !== undefined && prop.bhk !== criteria.bhk) continue;
    if (criteria.readiness && prop.readiness !== criteria.readiness) continue;
    if (
      criteria.city &&
      !prop.city.toLowerCase().includes(criteria.city.trim().toLowerCase())
    ) {
      continue;
    }
    if (
      criteria.area &&
      !prop.area.toLowerCase().includes(criteria.area.trim().toLowerCase())
    ) {
      continue;
    }
    if (
      criteria.maxBudgetInr !== undefined &&
      prop.priceInr !== null &&
      prop.priceInr > criteria.maxBudgetInr
    ) {
      continue;
    }

    const verifiedMs = Date.parse(prop.lastVerifiedAt);
    const staleWarning = Number.isNaN(verifiedMs) || nowMs - verifiedMs > maxStaleMs;
    const priceConfirmationRequired = prop.priceInr === null || staleWarning;

    matches.push({
      ...prop,
      staleWarning,
      priceConfirmationRequired
    });

    if (matches.length >= criteria.limit) break;
  }

  return {
    matches,
    broadenSuggested: matches.length === 0
  };
}
