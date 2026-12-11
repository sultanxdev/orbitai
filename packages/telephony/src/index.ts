export interface DidRouteRecord {
  e164Number: string;
  tenantId: string;
  deploymentId: string;
  active: boolean;
  tenantStatus: "active" | "suspended";
  fallbackHumanNumber?: string;
}

export type DidResolutionResult =
  | { resolved: true; route: DidRouteRecord }
  | { resolved: false; reason: "unknown_did" | "inactive_did" | "tenant_suspended" };

export function normalizeE164(phone: string): string {
  return phone.replace(/[\s()-]/g, "");
}

/**
 * Resolves an inbound dialed number (DID) to exactly one active tenant deployment.
 * Unknown, inactive, or suspended routes fail closed without leaking another tenant's config.
 */
export function resolveDidToTenant(
  routes: readonly DidRouteRecord[],
  calledNumber: string
): DidResolutionResult {
  const normalized = normalizeE164(calledNumber);
  const match = routes.find((r) => normalizeE164(r.e164Number) === normalized);

  if (!match) {
    return { resolved: false, reason: "unknown_did" };
  }
  if (match.tenantStatus !== "active") {
    return { resolved: false, reason: "tenant_suspended" };
  }
  if (!match.active) {
    return { resolved: false, reason: "inactive_did" };
  }

  return { resolved: true, route: match };
}

export type TransferStatus = "initiated" | "connected" | "failed" | "timeout" | "cancelled";

export interface TransferResult {
  status: TransferStatus;
  fallbackCallbackRequired: boolean;
}

export function evaluateTransferOutcome(status: TransferStatus): TransferResult {
  return {
    status,
    fallbackCallbackRequired: status === "failed" || status === "timeout" || status === "cancelled"
  };
}
