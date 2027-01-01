-- Phase 4 Migration: SiteVisitSlot, Digital Property Kit tracking & ToolCallLog index
-- Safe, idempotent SQL migration for existing PostgreSQL / Neon deployments.

CREATE TABLE IF NOT EXISTS "SiteVisitSlot" (
  "id" TEXT NOT NULL,
  "workspaceId" TEXT NOT NULL,
  "projectId" TEXT NOT NULL,
  "slotStart" TIMESTAMP(3) NOT NULL,
  "label" TEXT NOT NULL,
  "capacity" INTEGER NOT NULL DEFAULT 1,
  "bookedCount" INTEGER NOT NULL DEFAULT 0,
  "isActive" BOOLEAN NOT NULL DEFAULT true,
  "bookedByEnq" TEXT,
  "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "updatedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT "SiteVisitSlot_pkey" PRIMARY KEY ("id"),
  CONSTRAINT "SiteVisitSlot_projectId_fkey"
    FOREIGN KEY ("projectId") REFERENCES "Project"("id") ON DELETE CASCADE ON UPDATE CASCADE
);

CREATE UNIQUE INDEX IF NOT EXISTS "SiteVisitSlot_projectId_slotStart_key"
  ON "SiteVisitSlot"("projectId", "slotStart");

CREATE INDEX IF NOT EXISTS "SiteVisitSlot_projectId_isActive_slotStart_idx"
  ON "SiteVisitSlot"("projectId", "isActive", "slotStart");

ALTER TABLE "Enquiry" ADD COLUMN IF NOT EXISTS "brochureOpenedAt" TIMESTAMP(3);
ALTER TABLE "Enquiry" ADD COLUMN IF NOT EXISTS "propertyKitSentAt" TIMESTAMP(3);
ALTER TABLE "Enquiry" ADD COLUMN IF NOT EXISTS "deliveryChannel" TEXT;
