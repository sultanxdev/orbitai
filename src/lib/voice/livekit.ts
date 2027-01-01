import { randomUUID } from "node:crypto";
import { AccessToken, AgentDispatchClient, SipClient } from "livekit-server-sdk";
import type { CallMetadata, DispatchCallMetadata } from "@/agent/prompt";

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

/**
 * Preferred secret-free dispatch for the 3-layer multi-project worker.
 * Only IDs are placed in LiveKit metadata — never API keys or tokens.
 */
export async function dispatchEnquirySipCall(params: {
  sipTrunkId: string;
  phone: string;
  callerName: string;
  metadata: DispatchCallMetadata;
}) {
  const { httpHost, apiKey, apiSecret } = getLiveKitConfig();
  const roomName = `enq-${params.metadata.enquiryId}-${Date.now()}`;

  const dispatchClient = new AgentDispatchClient(httpHost, apiKey, apiSecret);
  await dispatchClient.createDispatch(roomName, AGENT_NAME, {
    metadata: JSON.stringify(params.metadata),
  });

  const sipClient = new SipClient(httpHost, apiKey, apiSecret);
  await sipClient.createSipParticipant(params.sipTrunkId, params.phone, roomName, {
    participantIdentity: `caller-${params.metadata.enquiryId}`,
    participantName: params.callerName,
    playDialtone: true,
  });

  return { roomName };
}

export async function dispatchScopedBrowserDemoToken(params: {
  callerName: string;
  metadata: DispatchCallMetadata;
}) {
  const { wsUrl, httpHost, apiKey, apiSecret } = getLiveKitConfig();
  const roomName = `demo-${randomUUID().slice(0, 8)}`;

  const dispatchClient = new AgentDispatchClient(httpHost, apiKey, apiSecret);
  await dispatchClient.createDispatch(roomName, AGENT_NAME, {
    metadata: JSON.stringify(params.metadata),
  });

  const token = new AccessToken(apiKey, apiSecret, {
    identity: `browser-${randomUUID().slice(0, 8)}`,
    name: params.callerName || "Demo Caller",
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

/** Legacy helper kept for backward compatibility with older call routes */
export async function dispatchAgentAndCreateBrowserToken(params: {
  metadata: CallMetadata;
}) {
  const { wsUrl, httpHost, apiKey, apiSecret } = getLiveKitConfig();
  const roomName = `demo-${randomUUID().slice(0, 8)}`;

  // Strip waToken so secrets never leave the server inside room metadata.
  const sanitizedMeta = { ...params.metadata, waToken: undefined };

  const dispatchClient = new AgentDispatchClient(httpHost, apiKey, apiSecret);
  await dispatchClient.createDispatch(roomName, AGENT_NAME, {
    metadata: JSON.stringify(sanitizedMeta),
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

/** Legacy SIP helper kept for backward compatibility — strips waToken from metadata */
export async function dispatchOutboundSipCall(params: {
  sipTrunkId: string;
  leadId: string;
  leadName: string;
  phone: string;
  metadata: CallMetadata;
}) {
  const { httpHost, apiKey, apiSecret } = getLiveKitConfig();
  const roomName = `sip-${params.leadId}-${Date.now()}`;

  // Strip waToken so secrets never leave the server inside room metadata.
  const sanitizedMeta = { ...params.metadata, waToken: undefined };

  const dispatchClient = new AgentDispatchClient(httpHost, apiKey, apiSecret);
  await dispatchClient.createDispatch(roomName, AGENT_NAME, {
    metadata: JSON.stringify(sanitizedMeta),
  });

  const sipClient = new SipClient(httpHost, apiKey, apiSecret);
  await sipClient.createSipParticipant(params.sipTrunkId, params.phone, roomName, {
    participantIdentity: `caller-${params.leadId}`,
    participantName: params.leadName,
    playDialtone: true,
  });

  return { roomName };
}
