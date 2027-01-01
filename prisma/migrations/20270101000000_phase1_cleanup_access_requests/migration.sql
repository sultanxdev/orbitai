-- Phase 1 Migration: Remove Dodo Payments leftovers and normalize AccessRequest fields
-- Review before applying to production PostgreSQL (`psql` or `npx prisma migrate resolve`).

-- 1. Drop legacy Dodo Payments columns from CompanyProfile & UsageRecord
ALTER TABLE "CompanyProfile" DROP COLUMN IF EXISTS "dodoCustomerId";

DO $$
BEGIN
  IF EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'UsageRecord' AND column_name = 'dodoEventId'
  ) AND NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'UsageRecord' AND column_name = 'usageEventId'
  ) THEN
    ALTER TABLE "UsageRecord" RENAME COLUMN "dodoEventId" TO "usageEventId";
  END IF;
END $$;

ALTER TABLE "UsageRecord" DROP COLUMN IF EXISTS "reportedToDodo";

-- 2. Ensure AccessRequest table exists with Phase 1 columns
CREATE TABLE IF NOT EXISTS "AccessRequest" (
  "id" TEXT NOT NULL,
  "workspaceId" TEXT NOT NULL DEFAULT 'default',
  "name" TEXT NOT NULL,
  "phone" TEXT NOT NULL,
  "email" TEXT NOT NULL,
  "companyName" TEXT NOT NULL,
  "city" TEXT,
  "monthlyLeadVolume" TEXT,
  "notes" TEXT,
  "status" TEXT NOT NULL DEFAULT 'NEW',
  "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "updatedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT "AccessRequest_pkey" PRIMARY KEY ("id")
);

DO $$
BEGIN
  IF EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'AccessRequest' AND column_name = 'company'
  ) AND NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'AccessRequest' AND column_name = 'companyName'
  ) THEN
    ALTER TABLE "AccessRequest" RENAME COLUMN "company" TO "companyName";
  END IF;

  IF EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'AccessRequest' AND column_name = 'monthlyLeads'
  ) AND NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'AccessRequest' AND column_name = 'monthlyLeadVolume'
  ) THEN
    ALTER TABLE "AccessRequest" RENAME COLUMN "monthlyLeads" TO "monthlyLeadVolume";
  END IF;

  IF EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'AccessRequest' AND column_name = 'message'
  ) AND NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'AccessRequest' AND column_name = 'notes'
  ) THEN
    ALTER TABLE "AccessRequest" RENAME COLUMN "message" TO "notes";
  END IF;
END $$;

CREATE INDEX IF NOT EXISTS "AccessRequest_workspaceId_status_createdAt_idx"
  ON "AccessRequest"("workspaceId", "status", "createdAt" DESC);
