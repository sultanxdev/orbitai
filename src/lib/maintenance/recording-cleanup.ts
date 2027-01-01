import { prisma } from "@/lib/db/prisma";
import { logger } from "@/lib/observability/logger";

export const ALLOWED_RETENTION_DAYS = [30, 60, 90] as const;

export function resolveRetentionDays(raw?: string | number | null): 30 | 60 | 90 {
  const num = Number(raw ?? process.env.RECORDING_RETENTION_DAYS ?? 60);
  if (num === 30) return 30;
  if (num === 90) return 90;
  return 60;
}

export function computeRetentionCutoff(retentionDays: 30 | 60 | 90, now = new Date()): Date {
  return new Date(now.getTime() - retentionDays * 86_400_000);
}

/**
 * Clears expired call recording references past 30/60/90-day retention policy
 * while keeping anonymized call metrics intact for analytics.
 */
export async function cleanupExpiredRecordings(options?: {
  retentionDays?: 30 | 60 | 90;
  now?: Date;
}): Promise<{
  retentionDays: 30 | 60 | 90;
  cutoffIso: string;
  clearedCount: number;
  egressIds: string[];
}> {
  const retentionDays = options?.retentionDays ?? resolveRetentionDays();
  const cutoff = computeRetentionCutoff(retentionDays, options?.now);

  const expired = await prisma.call.findMany({
    where: {
      createdAt: { lt: cutoff },
      OR: [{ recordingUrl: { not: null } }, { recordingEgressId: { not: null } }],
    },
    take: 500,
    select: { id: true, recordingEgressId: true },
  });

  if (expired.length === 0) {
    return {
      retentionDays,
      cutoffIso: cutoff.toISOString(),
      clearedCount: 0,
      egressIds: [],
    };
  }

  const ids = expired.map((c) => c.id);
  await prisma.call.updateMany({
    where: { id: { in: ids } },
    data: { recordingUrl: null, recordingEgressId: null },
  });

  const egressIds = expired
    .map((c) => c.recordingEgressId)
    .filter((id): id is string => Boolean(id));

  logger.info("Expired call recording references purged", {
    retentionDays,
    cutoffIso: cutoff.toISOString(),
    clearedCount: expired.length,
  });

  return {
    retentionDays,
    cutoffIso: cutoff.toISOString(),
    clearedCount: expired.length,
    egressIds,
  };
}
