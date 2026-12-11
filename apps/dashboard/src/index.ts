import { assertTenantAccess, AuthorizationError, type AuthActor, type UserRole } from "@orbitai/auth";
import { SYNTHETIC_DEMO_PROPERTIES } from "@orbitai/database";
import { createInMemoryToolStore, type TenantToolStore } from "@orbitai/tool-runtime";

const VALID_ROLES = new Set<UserRole>([
  "owner_admin",
  "manager",
  "sales_agent",
  "read_only",
  "service_operator",
  "platform_admin"
]);

function baseHeaders(contentType: string): Record<string, string> {
  return {
    "Content-Type": contentType,
    "X-Robots-Tag": "noindex, nofollow",
    "Cache-Control": "no-store",
    "Strict-Transport-Security": "max-age=31536000; includeSubDomains",
    "X-Content-Type-Options": "nosniff",
    "X-Frame-Options": "DENY",
    "Referrer-Policy": "no-referrer"
  };
}

function parseSessionActor(request: Request): AuthActor | null {
  const userId = request.headers.get("x-user-id");
  const role = request.headers.get("x-user-role") as UserRole | null;
  const tenantId = request.headers.get("x-tenant-id");
  if (!userId || !role || !VALID_ROLES.has(role)) {
    return null;
  }
  return { userId, role, tenantId };
}

function renderDashboardHtml(params: {
  actor: AuthActor;
  tenantId: string;
  store: TenantToolStore;
}): string {
  const props = params.store.properties.filter((p) => p.tenantId === params.tenantId);
  const leads = params.store.leads.filter((l) => l.tenantId === params.tenantId);
  const appointments = params.store.appointments.filter((a) => a.tenantId === params.tenantId);
  const callbacks = params.store.callbacks.filter((c) => c.tenantId === params.tenantId);
  const isOperator = params.actor.role === "service_operator" || params.actor.role === "platform_admin";

  return `<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1" />
  <meta name="robots" content="noindex, nofollow" />
  <title>OrbitAI Dashboard — ${params.tenantId}</title>
  <style>
    body { font-family: system-ui, sans-serif; margin: 0; padding: 2rem; background: #0b0f17; color: #eef2f7; }
    main { max-width: 1024px; margin: 0 auto; }
    .cards { display: grid; grid-template-columns: repeat(auto-fit, minmax(180px, 1fr)); gap: 1rem; margin: 1.5rem 0; }
    .card { background: #121826; border: 1px solid #253047; border-radius: 10px; padding: 1rem; }
    table { width: 100%; border-collapse: collapse; margin-top: 1rem; }
    th, td { text-align: left; border-bottom: 1px solid #253047; padding: 0.6rem; font-size: 0.9rem; }
    .muted { color: #9aa7bd; font-size: 0.88rem; }
  </style>
</head>
<body>
  <main>
    <h1>OrbitAI Workspace (${params.tenantId})</h1>
    <p class="muted">Signed in as <code>${params.actor.userId}</code> (${params.actor.role})</p>
    <section class="cards">
      <div class="card"><strong>Properties</strong><div>${props.length}</div></div>
      <div class="card"><strong>Leads</strong><div>${leads.length}</div></div>
      <div class="card"><strong>Appointments</strong><div>${appointments.length}</div></div>
      <div class="card"><strong>Open Callbacks</strong><div>${callbacks.length}</div></div>
    </section>
    <section>
      <h2>Verified Property Inventory</h2>
      <table>
        <thead><tr><th>Title</th><th>Area</th><th>Status</th><th>Last Verified</th><th>Source</th></tr></thead>
        <tbody>
          ${props
            .map(
              (p) =>
                `<tr><td>${p.title}</td><td>${p.area}</td><td>${p.availabilityStatus}</td><td>${p.lastVerifiedAt}</td><td>${p.source}</td></tr>`
            )
            .join("")}
        </tbody>
      </table>
    </section>
    ${
      isOperator
        ? `<section><h2>Internal Operator Console</h2><p class="muted">Workflow publish/rollback, DID routing diagnostics, and outbox controls active for ${params.actor.role}.</p></section>`
        : ""
    }
  </main>
</body>
</html>`;
}

export function createDashboardHandler(store: TenantToolStore = createInMemoryToolStore(SYNTHETIC_DEMO_PROPERTIES)) {
  return {
    async fetch(request: Request): Promise<Response> {
      const url = new URL(request.url);

      if (url.pathname === "/robots.txt") {
        return new Response("User-agent: *\nDisallow: /\n", {
          status: 200,
          headers: baseHeaders("text/plain; charset=utf-8")
        });
      }

      if (url.pathname === "/health") {
        return new Response(JSON.stringify({ status: "ok", service: "orbitai-dashboard" }), {
          status: 200,
          headers: baseHeaders("application/json; charset=utf-8")
        });
      }

      const actor = parseSessionActor(request);
      if (!actor) {
        return new Response(
          JSON.stringify({ code: "unauthorized", message: "Authentication required" }),
          { status: 401, headers: baseHeaders("application/json; charset=utf-8") }
        );
      }

      const requestedTenantId = url.searchParams.get("tenantId") ?? actor.tenantId ?? "";
      if (!requestedTenantId) {
        return new Response(
          JSON.stringify({ code: "validation_error", message: "Missing tenant scope" }),
          { status: 400, headers: baseHeaders("application/json; charset=utf-8") }
        );
      }

      try {
        if (url.pathname === "/operator") {
          assertTenantAccess(actor, requestedTenantId, "workflow:publish");
        } else {
          assertTenantAccess(actor, requestedTenantId, "properties:read");
        }
      } catch (error) {
        if (error instanceof AuthorizationError) {
          return new Response(
            JSON.stringify({ code: "forbidden", message: error.message }),
            { status: 403, headers: baseHeaders("application/json; charset=utf-8") }
          );
        }
        throw error;
      }

      return new Response(
        renderDashboardHtml({ actor, tenantId: requestedTenantId, store }),
        { status: 200, headers: baseHeaders("text/html; charset=utf-8") }
      );
    }
  };
}

export default createDashboardHandler();
