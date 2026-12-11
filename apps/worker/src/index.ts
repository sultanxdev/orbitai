import { dispatchOutboxJob, type OutboxJob } from "@orbitai/integrations";
import { createLogger } from "@orbitai/observability";

export type BillingPlan = "launch" | "growth" | "multi_branch";

const PLAN_CONFIG: Record<BillingPlan, { includedMinutes: number; overageRateInr: number }> = {
  launch: { includedMinutes: 1000, overageRateInr: 5.5 },
  growth: { includedMinutes: 3000, overageRateInr: 4.5 },
  multi_branch: { includedMinutes: 5000, overageRateInr: 4.25 }
};

export interface UsageRatingResult {
  billableMinutes: number;
  overageMinutes: number;
  overageChargeInr: number;
  estimatedVariableCostInr: number;
}

/**
 * Rates connected call seconds into billable minutes and overage against the tenant's plan.
 */
export function rateCallUsage(params: {
  plan: BillingPlan;
  connectedSeconds: number;
  minutesUsedBeforeCall: number;
}): UsageRatingResult {
  const billableMinutes = params.connectedSeconds <= 0 ? 0 : Math.ceil(params.connectedSeconds / 60);
  const cfg = PLAN_CONFIG[params.plan];
  const prevOverage = Math.max(0, params.minutesUsedBeforeCall - cfg.includedMinutes);
  const nextOverage = Math.max(0, params.minutesUsedBeforeCall + billableMinutes - cfg.includedMinutes);
  const overageMinutes = nextOverage - prevOverage;
  const overageChargeInr = Number((overageMinutes * cfg.overageRateInr).toFixed(2));
  const estimatedVariableCostInr = Number((billableMinutes * 1.9).toFixed(2));

  return {
    billableMinutes,
    overageMinutes,
    overageChargeInr,
    estimatedVariableCostInr
  };
}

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
