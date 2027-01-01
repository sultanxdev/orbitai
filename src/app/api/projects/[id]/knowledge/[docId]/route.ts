import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { getServerSession } from "@/lib/auth/session";
import { prisma } from "@/lib/db/prisma";
import { invalidateRagCache } from "@/lib/rag/search";

const approveSchema = z.object({
  approvedText: z.string().trim().min(10).max(100_000),
  action: z.enum(["save_preview", "approve_and_index"]).default("approve_and_index"),
});

export async function PATCH(
  req: NextRequest,
  context: { params: Promise<{ id: string; docId: string }> }
) {
  const session = await getServerSession();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { id: projectId, docId } = await context.params;
  const existing = await prisma.knowledgeDocument.findFirst({
    where: { id: docId, projectId },
    select: { id: true },
  });
  if (!existing) {
    return NextResponse.json({ error: "KnowledgeDocument not found" }, { status: 404 });
  }

  const parsed = approveSchema.safeParse(await req.json().catch(() => null));
  if (!parsed.success) {
    return NextResponse.json(
      { error: "Provide at least 10 characters of extracted text." },
      { status: 400 }
    );
  }

  const nextStatus =
    parsed.data.action === "approve_and_index" ? "INDEXING" : "EXTRACTED_PREVIEW";

  const updated = await prisma.knowledgeDocument.update({
    where: { id: docId },
    data: {
      extractedTextPreview: parsed.data.approvedText,
      approvedText:
        parsed.data.action === "approve_and_index" ? parsed.data.approvedText : null,
      status: nextStatus,
      errorMessage: null,
    },
    select: { id: true, status: true, updatedAt: true },
  });

  return NextResponse.json({ ok: true, document: updated });
}

export async function DELETE(
  _req: NextRequest,
  context: { params: Promise<{ id: string; docId: string }> }
) {
  const session = await getServerSession();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { id: projectId, docId } = await context.params;
  await prisma.$transaction([
    prisma.knowledgeDocument.deleteMany({ where: { id: docId, projectId } }),
    prisma.project.update({
      where: { id: projectId },
      data: { knowledgeVersion: { increment: 1 } },
    }),
  ]);
  invalidateRagCache(projectId);

  return NextResponse.json({ ok: true });
}
