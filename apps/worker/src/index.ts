import { dispatchOutboxJob, type OutboxJob } from "@real-estate-voice-ai/integrations";
import { createLogger } from "@real-estate-voice-ai/observability";

export async function processOutboxBatch(
  jobs: readonly OutboxJob[],
  sender: (job: OutboxJob) => Promise<void>
): Promise<OutboxJob[]> {
  const logger = createLogger("post-call-worker");
  const results: OutboxJob[] = [];

  for (const job of jobs) {
    const updated = await dispatchOutboxJob(job, sender);
    logger.info("outbox_job_processed", {
      tenantId: job.tenantId,
      jobId: job.id,
      status: updated.status,
      retryCount: updated.retryCount
    });
    results.push(updated);
  }

  return results;
}
