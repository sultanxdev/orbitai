import { randomUUID } from "node:crypto";
import { AccessToken, AgentDispatchClient, SipClient } from "livekit-server-sdk";
import type { CallMetadata } from "@/agent/prompt";

const AGENT_NAME = "orbitai-hinglish-qualifier";

function getLiveKitConfig() {
  const wsUrl = process.env.LIVEKIT_URL?.trim();
  const apiKey = process.env.LIVEKIT_API_KEY?.trim();
  const apiSecret = process.env.LIVEKIT_API_SECRET?.trim();

  if (!wsUrl || !apiKey || !apiSecret) {
    throw new Error("Missing LIVEKIT_URL, LIVEKIT_API_KEY, or LIVEKIT_API_SECRET");
  }

  const httpHost = wsUrl
    .replace(/^wss:\/\//, "https://")
    .replace(/^ws:\/\//, "http://");
  return { wsUrl, httpHost, apiKey, apiSecret };
}

export async function dispatchAgentAndCreateBrowserToken(params: {
  metadata: CallMetadata;
}) {
  const { wsUrl, httpHost, apiKey, apiSecret } = getLiveKitConfig();
  const roomName = `demo-${randomUUID().slice(0, 8)}`;

  const dispatchClient = new AgentDispatchClient(httpHost, apiKey, apiSecret);
  await dispatchClient.createDispatch(roomName, AGENT_NAME, {
    metadata: JSON.stringify(params.metadata),
  });

  const token = new AccessToken(apiKey, apiSecret, {
    identity: `browser-${randomUUID().slice(0, 8)}`,
    name: params.metadata.leadName || "Demo Caller",
    ttl: "5m",
  });

  token.addGrant({
    room: roomName,
    roomJoin: true,
    canPublish: true,
    canSubscribe: true,
    canPublishData: true,
  });

  return {
    token: await token.toJwt(),
    serverUrl: wsUrl,
    roomName,
    expiresInSec: 180,
  };
}

export async function dispatchOutboundSipCall(params: {
  sipTrunkId: string;
  leadId: string;
  leadName: string;
  phone: string;
  metadata: CallMetadata;
}) {
  const { httpHost, apiKey, apiSecret } = getLiveKitConfig();
  const roomName = `sip-${params.leadId}-${Date.now()}`;

  const dispatchClient = new AgentDispatchClient(httpHost, apiKey, apiSecret);
  await dispatchClient.createDispatch(roomName, AGENT_NAME, {
    metadata: JSON.stringify(params.metadata),
  });

  const sipClient = new SipClient(httpHost, apiKey, apiSecret);
  await sipClient.createSipParticipant(params.sipTrunkId, params.phone, roomName, {
    participantIdentity: `caller-${params.leadId}`,
    participantName: params.leadName,
    playDialtone: true,
  });

  return { roomName };
}
