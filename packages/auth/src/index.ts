export type UserRole =
  | "owner_admin"
  | "manager"
  | "sales_agent"
  | "read_only"
  | "service_operator"
  | "platform_admin";

export type Permission =
  | "calls:read"
  | "leads:read"
  | "leads:write"
  | "leads:assign"
  | "properties:read"
  | "properties:write"
  | "appointments:read"
  | "appointments:write"
  | "usage:read"
  | "billing:manage"
  | "workflow:publish"
  | "tenant:provision";

export interface AuthActor {
  userId: string;
  tenantId: string | null;
  role: UserRole;
  assignedLeadIds?: string[];
}

const ROLE_PERMISSIONS: Record<UserRole, readonly Permission[]> = {
  owner_admin: [
    "calls:read",
    "leads:read",
    "leads:write",
    "leads:assign",
    "properties:read",
    "properties:write",
    "appointments:read",
    "appointments:write",
    "usage:read",
    "billing:manage"
  ],
  manager: [
    "calls:read",
    "leads:read",
    "leads:write",
    "leads:assign",
    "properties:read",
    "appointments:read",
    "appointments:write"
  ],
  sales_agent: ["leads:read", "leads:write", "properties:read", "appointments:read"],
  read_only: ["calls:read", "leads:read", "properties:read", "appointments:read"],
  service_operator: [
    "calls:read",
    "leads:read",
    "leads:write",
    "properties:read",
    "properties:write",
    "appointments:read",
    "appointments:write",
    "usage:read",
    "workflow:publish",
    "tenant:provision"
  ],
  platform_admin: [
    "calls:read",
    "leads:read",
    "leads:write",
    "leads:assign",
    "properties:read",
    "properties:write",
    "appointments:read",
    "appointments:write",
    "usage:read",
    "billing:manage",
    "workflow:publish",
    "tenant:provision"
  ]
};

export class AuthorizationError extends Error {
  constructor(message: string) {
    super(message);
    this.name = "AuthorizationError";
  }
}

export function hasPermission(role: UserRole, permission: Permission): boolean {
  return ROLE_PERMISSIONS[role].includes(permission);
}

/**
 * Enforces server-side tenant boundary and role permission before accessing any resource.
 */
export function assertTenantAccess(
  actor: AuthActor,
  resourceTenantId: string,
  permission: Permission
): void {
  if (!hasPermission(actor.role, permission)) {
    throw new AuthorizationError(`Role '${actor.role}' lacks permission '${permission}'`);
  }

  const isInternal = actor.role === "service_operator" || actor.role === "platform_admin";
  if (!isInternal && actor.tenantId !== resourceTenantId) {
    throw new AuthorizationError("Cross-tenant access denied");
  }
}
