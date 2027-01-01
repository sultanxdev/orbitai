-- Phase 2 Migration: Multi-Project Hierarchy, configVersion, Consent Audit & ProviderCredential.extraConfigJson
-- Safe, idempotent SQL migration for existing PostgreSQL / Neon deployments.

-- 1. Workspace safety caps & cross-runtime cache invalidation version
ALTER TABLE "Workspace" ADD COLUMN IF NOT EXISTS "configVersion" INTEGER NOT NULL DEFAULT 1;
ALTER TABLE "Workspace" ADD COLUMN IF NOT EXISTS "maxDailyCallMinutes" INTEGER NOT NULL DEFAULT 600;
ALTER TABLE "Workspace" ADD COLUMN IF NOT EXISTS "maxConcurrentCalls" INTEGER NOT NULL DEFAULT 5;
ALTER TABLE "Workspace" DROP COLUMN IF EXISTS "ownerWhatsAppNumber";

-- 2. ProviderCredential: rename metaJson -> extraConfigJson
DO $$
BEGIN
  IF EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'ProviderCredential' AND column_name = 'metaJson'
  ) AND NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'ProviderCredential' AND column_name = 'extraConfigJson'
  ) THEN
    ALTER TABLE "ProviderCredential" RENAME COLUMN "metaJson" TO "extraConfigJson";
  END IF;
END $$;

ALTER TABLE "ProviderCredential" ADD COLUMN IF NOT EXISTS "extraConfigJson" JSONB;

-- 3. Contact consent audit fields
ALTER TABLE "Contact" ADD COLUMN IF NOT EXISTS "optOutAt" TIMESTAMP(3);
ALTER TABLE "Contact" ADD COLUMN IF NOT EXISTS "consentSource" TEXT;
ALTER TABLE "Contact" ADD COLUMN IF NOT EXISTS "metaFormId" TEXT;
ALTER TABLE "Contact" ADD COLUMN IF NOT EXISTS "consentCapturedAt" TIMESTAMP(3);

-- 4. Enquiry tier field synced with legacy heat
ALTER TABLE "Enquiry" ADD COLUMN IF NOT EXISTS "tier" TEXT NOT NULL DEFAULT 'COLD';
UPDATE "Enquiry" SET "tier" = "heat" WHERE "tier" IS NULL OR "tier" = '';
