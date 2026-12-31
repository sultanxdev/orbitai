import {
  EgressClient,
  EncodedFileOutput,
  EncodedFileType,
  S3Upload,
} from "livekit-server-sdk";

export interface RecordingConfig {
  bucket: string;
  endpoint?: string;
  region: string;
  accessKey: string;
  secretKey: string;
  publicBaseUrl?: string;
}

export function buildRecordingObjectKey(
  roomName: string,
  now: Date = new Date()
): string {
  const safeRoom = roomName.replace(/[^a-zA-Z0-9_-]/g, "-").slice(0, 100);
  const year = now.getUTCFullYear();
  const month = String(now.getUTCMonth() + 1).padStart(2, "0");
  const day = String(now.getUTCDate()).padStart(2, "0");
  return `recordings/${year}/${month}/${day}/${safeRoom}.ogg`;
}

export function buildRecordingPublicUrl(
  objectKey: string,
  publicBaseUrl?: string | null
): string | undefined {
  const trimmed = publicBaseUrl?.trim();
  if (!trimmed) return undefined;
  return `${trimmed.replace(/\/+$/, "")}/${objectKey.replace(/^\/+/, "")}`;
}

export function getRecordingConfig(
  env: Record<string, string | undefined> = process.env
): RecordingConfig | null {
  if (env.ENABLE_CALL_RECORDING?.trim().toLowerCase() !== "true") {
    return null;
  }

  const bucket = env.RECORDING_S3_BUCKET?.trim();
  const accessKey = env.RECORDING_S3_ACCESS_KEY?.trim();
  const secretKey = env.RECORDING_S3_SECRET_KEY?.trim();
  if (!bucket || !accessKey || !secretKey) {
    return null;
  }

  return {
    bucket,
    endpoint: env.RECORDING_S3_ENDPOINT?.trim() || undefined,
    region: env.RECORDING_S3_REGION?.trim() || "auto",
    accessKey,
    secretKey,
    publicBaseUrl: env.RECORDING_PUBLIC_BASE_URL?.trim() || undefined,
  };
}

function getLiveKitHttpHost(env: Record<string, string | undefined> = process.env) {
  const wsUrl = env.LIVEKIT_URL?.trim();
  const apiKey = env.LIVEKIT_API_KEY?.trim();
  const apiSecret = env.LIVEKIT_API_SECRET?.trim();
  if (!wsUrl || !apiKey || !apiSecret) return null;

  const httpHost = wsUrl
    .replace(/^wss:\/\//, "https://")
    .replace(/^ws:\/\//, "http://");
  return { httpHost, apiKey, apiSecret };
}

export async function startCallRecording(roomName: string): Promise<{
  started: boolean;
  skipped?: boolean;
  egressId?: string;
  objectKey?: string;
  recordingUrl?: string;
  reason?: string;
}> {
  const config = getRecordingConfig();
  if (!config) {
    return {
      started: false,
      skipped: true,
      reason: "Call recording disabled or S3/R2 storage env vars not set",
    };
  }

  const lk = getLiveKitHttpHost();
  if (!lk) {
    return {
      started: false,
      skipped: true,
      reason: "LiveKit credentials missing for egress recording",
    };
  }

  try {
    const objectKey = buildRecordingObjectKey(roomName);
    const recordingUrl = buildRecordingPublicUrl(objectKey, config.publicBaseUrl);
    const egressClient = new EgressClient(lk.httpHost, lk.apiKey, lk.apiSecret);

    const output = new EncodedFileOutput({
      fileType: EncodedFileType.OGG,
      filepath: objectKey,
      output: {
        case: "s3",
        value: new S3Upload({
          bucket: config.bucket,
          region: config.region,
          endpoint: config.endpoint,
          accessKey: config.accessKey,
          secret: config.secretKey,
          forcePathStyle: Boolean(config.endpoint),
        }),
      },
    });

    const info = await egressClient.startRoomCompositeEgress(roomName, output, {
      audioOnly: true,
    });

    return {
      started: true,
      egressId: info.egressId,
      objectKey,
      recordingUrl,
    };
  } catch (err) {
    console.warn("[recording] Failed to start LiveKit egress:", err);
    return {
      started: false,
      reason: err instanceof Error ? err.message : "Egress start failed",
    };
  }
}

export async function stopCallRecording(egressId: string): Promise<boolean> {
  if (!egressId) return false;
  const lk = getLiveKitHttpHost();
  if (!lk) return false;

  try {
    const egressClient = new EgressClient(lk.httpHost, lk.apiKey, lk.apiSecret);
    await egressClient.stopEgress(egressId);
    return true;
  } catch {
    // Egress often completes automatically when the room closes.
    return false;
  }
}
