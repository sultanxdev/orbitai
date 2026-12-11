import { createHmac } from "node:crypto";
import type { AddressInfo } from "node:net";
import { describe, expect, it } from "vitest";
import { createApiApp } from "../../apps/api/src/app.js";
import { VoiceCallController } from "../../apps/voice-agent/src/agent-session.js";
import webWorker from "../../apps/web/src/worker.js";
import { SYNTHETIC_DEMO_PROPERTIES } from "../../packages/database/src/index.js";
import { createInMemoryToolStore, TenantToolGateway } from "../../packages/tool-runtime/src/index.js";

describe("Applications integration checks", () => {
  it("serves edge landing page, health, SEO files, and synthetic properties", async () => {
    const homeRes = await webWorker.fetch(new Request("https://realestate.sultanx.dev/"));
    expect(homeRes.status).toBe(200);
    expect(homeRes.headers.get("x-frame-options")).toBe("DENY");
    expect(await homeRes.text()).toContain("Real Estate Voice AI");

    const healthRes = await webWorker.fetch(new Request("https://realestate.sultanx.dev/health"));
    expect(healthRes.status).toBe(200);
    const healthJson = (await healthRes.json()) as { status: string };
    expect(healthJson.status).toBe("ok");

    const propsRes = await webWorker.fetch(
      new Request("https://realestate.sultanx.dev/api/v1/demo/properties?intent=buy&bhk=3")
    );
    expect(propsRes.status).toBe(200);
    const propsJson = (await propsRes.json()) as { synthetic: boolean; items: unknown[] };
    expect(propsJson.synthetic).toBe(true);
    expect(propsJson.items.length).toBeGreaterThan(0);

    const robotsRes = await webWorker.fetch(new Request("https://realestate.sultanx.dev/robots.txt"));
    expect(robotsRes.status).toBe(200);
    expect(await robotsRes.text()).toContain("Sitemap: https://realestate.sultanx.dev/sitemap.xml");
  });

  it("handles voice call turns and human handoff fallback", () => {
    const store = createInMemoryToolStore(SYNTHETIC_DEMO_PROPERTIES);
    const gateway = new TenantToolGateway("tenant_demo_ggn", store);
    const controller = new VoiceCallController("tenant_demo_ggn", "call_test_1", gateway);

    expect(controller.getOpeningGreeting()).toContain("AI receptionist");

    const searchTurn = controller.handleCallerUtterance("I want to buy a 3 BHK on Sohna Road");
    expect(searchTurn.usedTool).toBe("search_properties");
    expect(searchTurn.replyText).toContain("Emerald Enclave");

    const handoffTurn = controller.handleCallerUtterance("Please connect me to a human agent");
    expect(handoffTurn.handedOff).toBe(true);
    expect(store.callbacks.length).toBe(1);
  });

  it("enforces tenant isolation and signed webhooks on Control Plane API", async () => {
    const secret = "ci-webhook-secret";
    const app = createApiApp({ webhookSecret: secret });
    const server = app.listen(0);
    const address = server.address() as AddressInfo;
    const baseUrl = `http://127.0.0.1:${address.port}`;

    try {
      const deniedRes = await fetch(`${baseUrl}/api/v1/properties?tenantId=other_tenant`, {
        headers: {
          "x-user-id": "user_1",
          "x-user-role": "owner_admin",
          "x-tenant-id": "tenant_demo_ggn"
        }
      });
      expect(deniedRes.status).toBe(403);

      const okRes = await fetch(`${baseUrl}/api/v1/properties?intent=buy&bhk=3`, {
        headers: {
          "x-user-id": "user_1",
          "x-user-role": "owner_admin",
          "x-tenant-id": "tenant_demo_ggn"
        }
      });
      expect(okRes.status).toBe(200);
      const body = (await okRes.json()) as { matches: unknown[] };
      expect(body.matches.length).toBeGreaterThan(0);

      const payload = JSON.stringify({ eventId: "evt_900", leadId: "lead_1" });
      const ts = String(Math.floor(Date.now() / 1000));
      const sig = createHmac("sha256", secret).update(`${ts}.${payload}`).digest("hex");

      const webhookRes = await fetch(`${baseUrl}/api/v1/webhooks/crm`, {
        method: "POST",
        headers: {
          "content-type": "application/json",
          "x-tenant-id": "tenant_demo_ggn",
          "x-webhook-timestamp": ts,
          "x-webhook-signature": sig
        },
        body: payload
      });
      expect(webhookRes.status).toBe(202);
    } finally {
      await new Promise<void>((resolve) => server.close(() => resolve()));
    }
  });
});
