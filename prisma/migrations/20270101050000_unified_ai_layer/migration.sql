-- Unified AI Layer Migration:
-- 1. CredentialRole & CredentialSlot enums + unique (workspaceId, role, slot)
-- 2. Vector space lock to vector(1024) + embeddingProvider/embeddingModel on KnowledgeDocument

DO $$
BEGIN
  IF NOT EXISTS (SELECT 1 FROM pg_type WHERE typname = 'CredentialRole') THEN
    CREATE TYPE "CredentialRole" AS ENUM ('LLM_VOICE', 'LLM_VISION', 'EMBEDDING', 'RERANKER', 'STT', 'TTS');
  END IF;
  IF NOT EXISTS (SELECT 1 FROM pg_type WHERE typname = 'CredentialSlot') THEN
    CREATE TYPE "CredentialSlot" AS ENUM ('PRIMARY', 'SECONDARY', 'TERTIARY');
  END IF;
END $$;

ALTER TABLE "ProviderCredential"
  ADD COLUMN IF NOT EXISTS "role" "CredentialRole" NOT NULL DEFAULT 'LLM_VOICE';

-- Convert slot TEXT -> CredentialSlot safely when upgrading existing rows
DO $$
BEGIN
  IF EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'ProviderCredential' AND column_name = 'slot' AND data_type = 'text'
  ) THEN
    ALTER TABLE "ProviderCredential"
      ALTER COLUMN "slot" TYPE "CredentialSlot"
      USING UPPER("slot")::"CredentialSlot";
  END IF;
END $$;

ALTER TABLE "ProviderCredential" ALTER COLUMN "model" SET DEFAULT '';
UPDATE "ProviderCredential" SET "model" = '' WHERE "model" IS NULL;
ALTER TABLE "ProviderCredential" ALTER COLUMN "model" SET NOT NULL;

DROP INDEX IF EXISTS "ProviderCredential_workspaceId_provider_slot_key";
DROP INDEX IF EXISTS "ProviderCredential_workspaceId_provider_idx";

CREATE UNIQUE INDEX IF NOT EXISTS "ProviderCredential_workspaceId_role_slot_key"
  ON "ProviderCredential"("workspaceId", "role", "slot");
CREATE INDEX IF NOT EXISTS "ProviderCredential_workspaceId_role_isActive_idx"
  ON "ProviderCredential"("workspaceId", "role", "isActive");

-- Lock KnowledgeChunk.embedding to vector(1024)
ALTER TABLE "KnowledgeDocument" ADD COLUMN IF NOT EXISTS "embeddingProvider" TEXT;
ALTER TABLE "KnowledgeDocument" ADD COLUMN IF NOT EXISTS "embeddingModel" TEXT;

DROP INDEX IF EXISTS "KnowledgeChunk_embedding_hnsw_idx";
UPDATE "KnowledgeChunk" SET "embedding" = NULL WHERE "embedding" IS NOT NULL AND vector_dims("embedding") <> 1024;
ALTER TABLE "KnowledgeChunk" ALTER COLUMN "embedding" TYPE vector(1024);

CREATE INDEX IF NOT EXISTS "KnowledgeChunk_embedding_hnsw_idx"
  ON "KnowledgeChunk" USING hnsw ("embedding" vector_cosine_ops);
