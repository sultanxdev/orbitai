import { NextResponse } from "next/server";
import { resolveActiveEmbeddingIdentity } from "@/lib/ai/embedding-client";
import { resolveVoiceLLMChain } from "@/lib/ai/llm-client";
import { getServerSession } from "@/lib/auth/session";
import { DEFAULT_WORKSPACE_ID, ensureDefaultWorkspace } from "@/lib/config/runtime-config";
import { prisma } from "@/lib/db/prisma";

export async function GET() {
  const session = await getServerSession();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const workspace = await ensureDefaultWorkspace();

  const [
    pendingWebhooks,
    failedWebhooks,
    queuedCalls,
    unmappedForms,
    newAccessRequests,
    activeProjects,
    readyDocs,
    llmChain,
    activeEmbedding,
  ] = await Promise.all([
    prisma.webhookEvent.count({ where: { workspaceId: DEFAULT_WORKSPACE_ID, status: "PENDING" } }).catch(() => 0),
    prisma.webhookEvent.count({ where: { workspaceId: DEFAULT_WORKSPACE_ID, status: "FAILED" } }).catch(() => 0),
    prisma.scheduledCall.count({ where: { status: "PENDING" } }).catch(() => 0),
    prisma.unmappedAdForm.count({ where: { workspaceId: DEFAULT_WORKSPACE_ID, resolved: false } }).catch(() => 0),
    prisma.accessRequest.count({ where: { workspaceId: DEFAULT_WORKSPACE_ID, status: "NEW" } }).catch(() => 0),
    prisma.project.count({ where: { workspaceId: DEFAULT_WORKSPACE_ID, isActive: true } }).catch(() => 0),
    prisma.knowledgeDocument.count({ where: { status: "READY", project: { workspaceId: DEFAULT_WORKSPACE_ID } } }).catch(() => 0),
    resolveVoiceLLMChain(DEFAULT_WORKSPACE_ID).catch(() => []),
    resolveActiveEmbeddingIdentity(DEFAULT_WORKSPACE_ID).catch(() => null),
  ]);

  return NextResponse.json({
    workspace: {
      name: workspace.name,
      accentColor: workspace.accentColor,
      isDialingPaused: workspace.isDialingPaused,
      maxDailyCalls: workspace.maxDailyCalls,
      configVersion: workspace.configVersion,
    },
    counts: {
      pendingWebhooks,
      failedWebhooks,
      queuedCalls,
      unmappedForms,
      newAccessRequests,
      activeProjects,
      readyDocs,
    },
    aiStack: {
      voiceChain: llmChain.map((c) => `${c.provider}:${c.model}`),
      embedding: activeEmbedding ? `${activeEmbedding.provider}:${activeEmbedding.model}` : "keyword_only",
    },
  });
}
