import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "@/lib/auth/session";
import { prisma } from "@/lib/db/prisma";
import { invalidateRagCache } from "@/lib/rag/search";

/**
 * Re-queues all READY / FAILED documents in a project for re-indexing
 * after changing the workspace's active EMBEDDING provider/model.
 */
export async function POST(
  _req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const session = await getServerSession();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { id: projectId } = await context.params;
  const result = await prisma.knowledgeDocument.updateMany({
    where: {
      projectId,
      status: { in: ["READY", "FAILED"] },
      OR: [{ approvedText: { not: null } }, { extractedTextPreview: { not: null } }],
    },
    data: {
      status: "INDEXING",
      errorMessage: null,
    },
  });

  invalidateRagCache(projectId);
  return NextResponse.json({ ok: true, queuedForReindex: result.count });
}
