import { SYNTHETIC_DEMO_PROPERTIES } from "@real-estate-voice-ai/database";
import { createLogger } from "@real-estate-voice-ai/observability";
import { resolveDidToTenant } from "@real-estate-voice-ai/telephony";
import { createInMemoryToolStore, TenantToolGateway } from "@real-estate-voice-ai/tool-runtime";
import { VoiceCallController } from "./agent-session.js";

export * from "./agent-session.js";
export * from "./sarvam-adapter.js";

function runLocalSimulation() {
  const logger = createLogger("voice-agent-cli");
  const didResult = resolveDidToTenant(
    [
      {
        e164Number: "+911240000001",
        tenantId: "tenant_demo_ggn",
        deploymentId: "dep_demo_01",
        active: true,
        tenantStatus: "active"
      }
    ],
    "+911240000001"
  );

  if (!didResult.resolved) {
    logger.error("did_resolution_failed", { reason: didResult.reason });
    process.exitCode = 1;
    return;
  }

  const store = createInMemoryToolStore(SYNTHETIC_DEMO_PROPERTIES);
  const gateway = new TenantToolGateway(didResult.route.tenantId, store);
  const controller = new VoiceCallController(didResult.route.tenantId, "call_sim_001", gateway);

  logger.info("simulation_greeting", { text: controller.getOpeningGreeting() });
  const turn = controller.handleCallerUtterance("I want to buy a 3 BHK on Sohna Road");
  logger.info("simulation_turn", { usedTool: turn.usedTool, replyText: turn.replyText });
}

if (import.meta.url === `file://${process.argv[1]}`) {
  runLocalSimulation();
}
