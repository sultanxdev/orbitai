import type { PropertyRecord } from "@orbitai/contracts";

export * from "./schema.js";
export * from "./client.js";
export * from "./repository.js";

/**
 * Synthetic Gurgaon residential inventory used only for local development and automated tests.
 */
export const SYNTHETIC_DEMO_PROPERTIES: readonly PropertyRecord[] = [
  {
    id: "prop_ggn_001",
    tenantId: "tenant_demo_ggn",
    title: "Emerald Enclave 3 BHK Apartment",
    city: "Gurgaon",
    area: "Sohna Road",
    propertyType: "apartment",
    intent: "buy",
    bhk: 3,
    priceInr: 11_500_000,
    currency: "INR",
    areaSqFt: 1680,
    readiness: "ready_to_move",
    availabilityStatus: "available",
    lastVerifiedAt: new Date().toISOString(),
    source: "synthetic_demo_catalog"
  },
  {
    id: "prop_ggn_002",
    tenantId: "tenant_demo_ggn",
    title: "Aravalli Greens 3 BHK Residence",
    city: "Gurgaon",
    area: "Sohna Road",
    propertyType: "apartment",
    intent: "buy",
    bhk: 3,
    priceInr: 10_800_000,
    currency: "INR",
    areaSqFt: 1540,
    readiness: "ready_to_move",
    availabilityStatus: "available",
    lastVerifiedAt: new Date().toISOString(),
    source: "synthetic_demo_catalog"
  },
  {
    id: "prop_ggn_003",
    tenantId: "tenant_demo_ggn",
    title: "Golf Course Extension 2 BHK Suite",
    city: "Gurgaon",
    area: "Golf Course Extension Road",
    propertyType: "apartment",
    intent: "buy",
    bhk: 2,
    priceInr: 9_200_000,
    currency: "INR",
    areaSqFt: 1240,
    readiness: "ready_to_move",
    availabilityStatus: "available",
    lastVerifiedAt: new Date().toISOString(),
    source: "synthetic_demo_catalog"
  },
  {
    id: "prop_ggn_004",
    tenantId: "tenant_demo_ggn",
    title: "Sector 56 Semi-Furnished 3 BHK",
    city: "Gurgaon",
    area: "Sector 56",
    propertyType: "apartment",
    intent: "rent",
    bhk: 3,
    priceInr: 52_000,
    currency: "INR",
    areaSqFt: 1620,
    readiness: "ready_to_move",
    availabilityStatus: "available",
    lastVerifiedAt: new Date().toISOString(),
    source: "synthetic_demo_catalog"
  }
];
