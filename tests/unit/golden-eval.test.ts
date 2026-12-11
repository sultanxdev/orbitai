import { readFileSync } from "node:fs";
import type { AddressInfo } from "node:net";
import { resolve } from "node:path";
import { describe, expect, it } from "vitest";
import { DEFAULT_REAL_ESTATE_WORKFLOW_V1 } from "../../packages/agent-config/src/index.js";
import { SYNTHETIC_DEMO_PROPERTIES } from "../../packages/database/src/index.js";
import { createInMemoryToolStore, TenantToolGateway } from "../../packages/tool-runtime/src/index.js";
import { createApiApp } from "../../apps/api/src/app.js";
import { createDashboardHandler } from "../../apps/dashboard/src/index.js";
import { VoiceCallController } from "../../apps/voice-agent/src/agent-session.js";
import { dispatchInboundCallSession } from "../../apps/voice-agent/src/livekit-worker.js";
import { buildLatencySnapshot, SarvamSpeechAdapter } from "../../apps/voice-agent/src/sarvam-adapter.js";
import { rateCallUsage } from "../../apps/worker/src/index.js";

interface GoldenScenario {
  scenarioId: string;
  category: string;
  utterances: string[];
  sttConfidence?: number;
  expectedTool?: string;
  mustContain: string[];
  mustNotContain: string[];
  expectHandOff: boolean;
}

describe("Golden evaluation suite & Phase 1-2 security controls", () => {
  it("passes all golden voice scenarios with grounded facts and policy guardrails", () => {
    const raw = readFileSync(
      resolve(process.cwd(), "benchmarks/datasets/golden-scenarios.json"),
      "utf8"
    );
    const scenarios = JSON.parse(raw) as GoldenScenario[];

    for (const scenario of scenarios) {
      const store = createInMemoryToolStore(SYNTHETIC_DEMO_PROPERTIES);
      const gateway = new TenantToolGateway("tenant_demo_ggn", store);
      const controller = new VoiceCallController("tenant_demo_ggn", `call_${scenario.scenarioId}`, gateway);

      let lastTurn = controller.handleCallerUtterance(
        scenario.utterances[0] ?? "",
        scenario.sttConfidence ?? 0.95
      );
      for (let i = 1; i < scenario.utterances.length; i += 1) {
        lastTurn = controller.handleCallerUtterance(
          scenario.utterances[i] ?? "",
          scenario.sttConfidence ?? 0.95
        );
      }

      expect(lastTurn.handedOff, scenario.scenarioId).toBe(scenario.expectHandOff);
      if (scenario.expectedTool) {
        expect(lastTurn.usedTool, scenario.scenarioId).toBe(scenario.expectedTool);
      }
      for (const expected of scenario.mustContain) {
        expect(lastTurn.replyText.toLowerCase(), scenario.scenarioId).toContain(expected.toLowerCase());
      }
      for (const forbidden of scenario.mustNotContain) {
        expect(lastTurn.replyText.toLowerCase(), scenario.scenarioId).not.toContain(
          forbidden.toLowerCase()
        );
      }
    }
  });

  it("handles silence bounds and DID dispatch rejection safely", () => {
    const store = createInMemoryToolStore(SYNTHETIC_DEMO_PROPERTIES);
    const rejected = dispatchInboundCallSession(
      [
        {
          e164Number: "+911240000001",
          tenantId: "tenant_demo_ggn",
          deploymentId: "dep_1",
          active: true,
          tenantStatus: "active"
        }
      ],
      store,
      { calledDid: "+919999999999", callId: "call_rej", roomName: "room_rej" }
    );
    expect(rejected.accepted).toBe(false);

    const dispatched = dispatchInboundCallSession(
      [
        {
          e164Number: "+911240000001",
          tenantId: "tenant_demo_ggn",
          deploymentId: "dep_1",
          active: true,
          tenantStatus: "active"
        }
      ],
      store,
      { calledDid: "+911240000001", callId: "call_ok", roomName: "room_ok" }
    );
    expect(dispatched.accepted).toBe(true);
    expect(dispatched.controller?.handleSilence().ended).toBe(false);
    expect(dispatched.controller?.handleSilence().ended).toBe(false);
    expect(dispatched.controller?.handleSilence().ended).toBe(true);
  });

  it("supports Sarvam adapter mocked HTTP calls, AbortSignal barge-in, and latency snapshots", async () => {
    const mockFetch: typeof fetch = async (input) => {
      const url = String(input);
      if (url.endsWith("/speech-to-text")) {
        return new Response(
          JSON.stringify({ transcript: "3 BHK Sohna Road", confidence: 0.94, language_code: "en-IN" }),
          { status: 200 }
        );
      }
      if (url.endsWith("/text-to-speech")) {
        return new Response(JSON.stringify({ audios: ["AQID"], request_id: "req_tts_1" }), {
          status: 200
        });
      }
      return new Response("Not Found", { status: 404 });
    };

    const adapter = new SarvamSpeechAdapter({ apiKey: "test-sarvam-key", fetchImpl: mockFetch });
    const stt = await adapter.transcribeSegment(new Uint8Array([1, 2, 3]));
    expect(stt.transcript).toBe("3 BHK Sohna Road");

    const tts = await adapter.synthesizeSpeech("Hello from OrbitAI");
    expect(tts.cancelledByBargeIn).toBe(false);
    expect(tts.audioBase64).toBe("AQID");

    const bargeInController = new AbortController();
    bargeInController.abort();
    const cancelled = await adapter.synthesizeSpeech("Interrupted", bargeInController.signal);
    expect(cancelled.cancelledByBargeIn).toBe(true);

    const snap = buildLatencySnapshot({
      callId: "call_1",
      turnIndex: 1,
      sttMs: 320,
      llmMs: 480,
      toolMs: 65,
      ttsMs: 290
    });
    expect(snap.totalEotToFirstAudioMs).toBe(1155);
    expect(snap.withinTarget2500Ms).toBe(true);
  });

  it("enforces dashboard auth, RBAC, cross-tenant denial, and noindex headers", async () => {
    const dashboard = createDashboardHandler();

    const unauth = await dashboard.fetch(new Request("https://app.orbitai.sultanx.dev/"));
    expect(unauth.status).toBe(401);
    expect(unauth.headers.get("x-robots-tag")).toContain("noindex");

    const crossTenant = await dashboard.fetch(
      new Request("https://app.orbitai.sultanx.dev/?tenantId=other_tenant", {
        headers: {
          "x-user-id": "u1",
          "x-user-role": "owner_admin",
          "x-tenant-id": "tenant_demo_ggn"
        }
      })
    );
    expect(crossTenant.status).toBe(403);

    const clientOnOperator = await dashboard.fetch(
      new Request("https://app.orbitai.sultanx.dev/operator", {
        headers: {
          "x-user-id": "u1",
          "x-user-role": "owner_admin",
          "x-tenant-id": "tenant_demo_ggn"
        }
      })
    );
    expect(clientOnOperator.status).toBe(403);

    const operatorOk = await dashboard.fetch(
      new Request("https://app.orbitai.sultanx.dev/operator?tenantId=tenant_demo_ggn", {
        headers: {
          "x-user-id": "op1",
          "x-user-role": "service_operator",
          "x-tenant-id": "internal"
        }
      })
    );
    expect(operatorOk.status).toBe(200);
    expect(await operatorOk.text()).toContain("Internal Operator Console");
  });

  it("validates CSV import, workflow rollback, and usage rating", async () => {
    const app = createApiApp();
    const server = app.listen(0);
    const address = server.address() as AddressInfo;
    const baseUrl = `http://127.0.0.1:${address.port}`;

    try {
      const csv = [
        "id,title,city,area,propertyType,intent,bhk,priceInr,areaSqFt,readiness",
        "prop_csv_1,Skyline 2 BHK,Gurgaon,Sector 65,apartment,buy,2,9500000,1300,ready_to_move",
        "prop_bad,,Gurgaon,Sector 65,apartment,buy,2,9500000,1300,ready_to_move"
      ].join("\n");

      const importRes = await fetch(`${baseUrl}/api/v1/properties/import`, {
        method: "POST",
        headers: {
          "content-type": "application/json",
          "x-user-id": "u1",
          "x-user-role": "owner_admin",
          "x-tenant-id": "tenant_demo_ggn"
        },
        body: JSON.stringify({ csv, dryRun: false })
      });
      expect(importRes.status).toBe(200);
      const importBody = (await importRes.json()) as {
        importedCount: number;
        errorCount: number;
      };
      expect(importBody.importedCount).toBe(1);
      expect(importBody.errorCount).toBe(1);

      const v1 = structuredClone(DEFAULT_REAL_ESTATE_WORKFLOW_V1);
      const v2 = { ...structuredClone(DEFAULT_REAL_ESTATE_WORKFLOW_V1), version: "1.0.1" };
      for (const wf of [v1, v2]) {
        const pubRes = await fetch(`${baseUrl}/api/v1/deployments/dep_1/publish`, {
          method: "POST",
          headers: {
            "content-type": "application/json",
            "x-user-id": "op1",
            "x-user-role": "service_operator",
            "x-tenant-id": "internal"
          },
          body: JSON.stringify({ tenantId: "tenant_demo_ggn", workflow: wf })
        });
        expect(pubRes.status).toBe(200);
      }

      const rbRes = await fetch(`${baseUrl}/api/v1/deployments/dep_1/rollback`, {
        method: "POST",
        headers: {
          "content-type": "application/json",
          "x-user-id": "op1",
          "x-user-role": "service_operator",
          "x-tenant-id": "internal"
        },
        body: JSON.stringify({ tenantId: "tenant_demo_ggn" })
      });
      expect(rbRes.status).toBe(200);
      const rbBody = (await rbRes.json()) as { restoredVersion: string };
      expect(rbBody.restoredVersion).toBe("1.0.0");

      const rated = rateCallUsage({
        plan: "launch",
        connectedSeconds: 125,
        minutesUsedBeforeCall: 999
      });
      expect(rated.billableMinutes).toBe(3);
      expect(rated.overageMinutes).toBe(2);
      expect(rated.overageChargeInr).toBe(11);
    } finally {
      await new Promise<void>((resolvePromise) => server.close(() => resolvePromise()));
    }
  });
});
