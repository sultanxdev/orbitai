-- Phase 5 Migration: pgvector extension, Project.knowledgeVersion, KnowledgeDocument & KnowledgeChunk (HNSW + GIN)
-- Run on PostgreSQL 16 with pgvector installed (Neon supports pgvector natively; local Docker uses pgvector/pgvector:pg16).

CREATE EXTENSION IF NOT EXISTS vector;

ALTER TABLE "Project" ADD COLUMN IF NOT EXISTS "knowledgeVersion" INTEGER NOT NULL DEFAULT 1;

CREATE TABLE IF NOT EXISTS "KnowledgeDocument" (
  "id" TEXT NOT NULL,
  "projectId" TEXT NOT NULL,
  "filename" TEXT NOT NULL,
  "mimeType" TEXT NOT NULL DEFAULT 'application/pdf',
  "storageUrl" TEXT NOT NULL,
  "status" TEXT NOT NULL DEFAULT 'UPLOADED',
  "usedVisionOcr" BOOLEAN NOT NULL DEFAULT false,
  "extractedTextPreview" TEXT,
  "approvedText" TEXT,
  "chunkCount" INTEGER NOT NULL DEFAULT 0,
  "errorMessage" TEXT,
  "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "updatedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT "KnowledgeDocument_pkey" PRIMARY KEY ("id"),
  CONSTRAINT "KnowledgeDocument_projectId_fkey"
    FOREIGN KEY ("projectId") REFERENCES "Project"("id") ON DELETE CASCADE ON UPDATE CASCADE
);

CREATE INDEX IF NOT EXISTS "KnowledgeDocument_projectId_status_idx"
  ON "KnowledgeDocument"("projectId", "status");
CREATE INDEX IF NOT EXISTS "KnowledgeDocument_status_createdAt_idx"
  ON "KnowledgeDocument"("status", "createdAt" ASC);

CREATE TABLE IF NOT EXISTS "KnowledgeChunk" (
  "id" TEXT NOT NULL,
  "documentId" TEXT NOT NULL,
  "projectId" TEXT NOT NULL,
  "chunkIndex" INTEGER NOT NULL,
  "content" TEXT NOT NULL,
  "tokenCount" INTEGER NOT NULL DEFAULT 0,
  "embedding" vector(768),
  "contentTsv" tsvector,
  "metadataJson" JSONB,
  "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT "KnowledgeChunk_pkey" PRIMARY KEY ("id"),
  CONSTRAINT "KnowledgeChunk_documentId_fkey"
    FOREIGN KEY ("documentId") REFERENCES "KnowledgeDocument"("id") ON DELETE CASCADE ON UPDATE CASCADE,
  CONSTRAINT "KnowledgeChunk_projectId_fkey"
    FOREIGN KEY ("projectId") REFERENCES "Project"("id") ON DELETE CASCADE ON UPDATE CASCADE
);

CREATE INDEX IF NOT EXISTS "KnowledgeChunk_projectId_idx"
  ON "KnowledgeChunk"("projectId");
CREATE INDEX IF NOT EXISTS "KnowledgeChunk_documentId_chunkIndex_idx"
  ON "KnowledgeChunk"("documentId", "chunkIndex");

-- HNSW cosine index for fast semantic retrieval
CREATE INDEX IF NOT EXISTS "KnowledgeChunk_embedding_hnsw_idx"
  ON "KnowledgeChunk" USING hnsw ("embedding" vector_cosine_ops);

-- GIN index for hybrid full-text keyword ranking
CREATE INDEX IF NOT EXISTS "KnowledgeChunk_contentTsv_gin_idx"
  ON "KnowledgeChunk" USING gin ("contentTsv");
