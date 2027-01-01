import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { getServerSession } from "@/lib/auth/session";
import { prisma } from "@/lib/db/prisma";

const createDocSchema = z.object({
  filename: z.string().trim().min(1).max(200),
  mimeType: z.string().trim().max(120).optional(),
  storageUrl: z.string().trim().min(1).max(2_000_000), // Supports R2/S3 https:// URL or data: URI
});

export async function GET(
  _req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const session = await getServerSession();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { id: projectId } = await context.params;
  const documents = await prisma.knowledgeDocument.findMany({
    where: { projectId },
    orderBy: { createdAt: "desc" },
    select: {
      id: true,
      filename: true,
      mimeType: true,
      status: true,
      usedVisionOcr: true,
      extractedTextPreview: true,
      chunkCount: true,
      errorMessage: true,
      createdAt: true,
      updatedAt: true,
    },
  });

  return NextResponse.json({ documents });
}

export async function POST(
  req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const session = await getServerSession();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { id: projectId } = await context.params;
  const project = await prisma.project.findUnique({
    where: { id: projectId },
    select: { id: true },
  });
  if (!project) return NextResponse.json({ error: "Project not found" }, { status: 404 });

  const parsed = createDocSchema.safeParse(await req.json().catch(() => null));
  if (!parsed.success) {
    return NextResponse.json(
      { error: "Invalid document payload", details: parsed.error.flatten() },
      { status: 400 }
    );
  }

  const doc = await prisma.knowledgeDocument.create({
    data: {
      projectId,
      filename: parsed.data.filename,
      mimeType: parsed.data.mimeType || "application/pdf",
      storageUrl: parsed.data.storageUrl,
      status: "UPLOADED",
    },
    select: {
      id: true,
      filename: true,
      status: true,
      createdAt: true,
    },
  });

  return NextResponse.json({ ok: true, document: doc }, { status: 201 });
}
