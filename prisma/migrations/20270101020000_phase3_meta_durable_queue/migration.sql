-- Phase 3 Migration: Durable WebhookEvent queue columns & polling index
-- Safe, idempotent SQL migration for existing PostgreSQL / Neon deployments.

ALTER TABLE "WebhookEvent" ADD COLUMN IF NOT EXISTS "metaLeadgenId" TEXT;
ALTER TABLE "WebhookEvent" ADD COLUMN IF NOT EXISTS "metaFormId" TEXT;
ALTER TABLE "WebhookEvent" ADD COLUMN IF NOT EXISTS "attempts" INTEGER NOT NULL DEFAULT 0;
ALTER TABLE "WebhookEvent" ADD COLUMN IF NOT EXISTS "error" TEXT;

UPDATE "WebhookEvent" SET "error" = "errorMessage" WHERE "error" IS NULL AND "errorMessage" IS NOT NULL;
UPDATE "WebhookEvent" SET "status" = 'PENDING' WHERE "status" = 'RECEIVED';

CREATE UNIQUE INDEX IF NOT EXISTS "WebhookEvent_metaLeadgenId_key"
  ON "WebhookEvent"("metaLeadgenId") WHERE "metaLeadgenId" IS NOT NULL;

CREATE INDEX IF NOT EXISTS "WebhookEvent_status_createdAt_idx"
  ON "WebhookEvent"("status", "createdAt" ASC);
