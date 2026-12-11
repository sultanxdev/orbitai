import { createLogger } from "@orbitai/observability";
import { resolveDidToTenant, type DidRouteRecord } from "@orbitai/telephony";
import { TenantToolGateway, type TenantToolStore } from "@orbitai/tool-runtime";
import { VoiceCallController } from "./agent-session.js";

export interface InboundSipSessionInput {
  calledDid: string;
  callId: string;
  roomName: string;
}

export interface LiveKitDispatchResult {
  accepted: boolean;
  reason?: string;
  tenantId?: string;
  controller?: VoiceCallController;
  openingGreeting?: string;
}

/**
 * Entry boundary for LiveKit Agents JS room dispatch.
 * Validates the inbound DID before instantiating any tenant-scoped tool gateway.
 */
export function dispatchInboundCallSession(
  routes: readonly DidRouteRecord[],
  store: TenantToolStore,
  input: InboundSipSessionInput
): LiveKitDispatchResult {
  const logger = createLogger("livekit-dispatch", { callId: input.callId });
  const resolution = resolveDidToTenant(routes, input.calledDid);

  if (!resolution.resolved) {
    logger.warn("did_rejected", { reason: resolution.reason, roomName: input.roomName });
    return { accepted: false, reason: resolution.reason };
  }

  const gateway = new TenantToolGateway(resolution.route.tenantId, store);
  const controller = new VoiceCallController(resolution.route.tenantId, input.callId, gateway);
  const openingGreeting = controller.getOpeningGreeting();

  logger.info("call_session_dispatched", {
    tenantId: resolution.route.tenantId,
    deploymentId: resolution.route.deploymentId,
    roomName: input.roomName
  });

  return {
    accepted: true,
    tenantId: resolution.route.tenantId,
    controller,
    openingGreeting
  };
}
