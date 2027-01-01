import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { getServerSession } from "@/lib/auth/session";
import {
  bumpWorkspaceConfigVersion,
  DEFAULT_WORKSPACE_ID,
  ensureDefaultWorkspace,
} from "@/lib/config/runtime-config";
import { prisma } from "@/lib/db/prisma";
import { logger } from "@/lib/observability/logger";

const patchSchema = z.object({
  isDialingPaused: z.boolean().optional(),
  maxDailyCalls: z.number().int().min(1).max(5000).optional(),
});

export async function GET() {
  const session = await getServerSession();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const workspace = await ensureDefaultWorkspace();
  return NextResponse.json({
    isDialingPaused: workspace.isDialingPaused,
    maxDailyCalls: workspace.maxDailyCalls,
  });
}

export async function PATCH(req: NextRequest) {
  const session = await getServerSession();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const parsed = patchSchema.safeParse(await req.json());
  if (!parsed.success) {
    return NextResponse.json(
      { error: "Invalid dialing control payload", details: parsed.error.flatten() },
      { status: 400 }
    );
  }

  await ensureDefaultWorkspace();
  const updated = await prisma.workspace.update({
    where: { id: DEFAULT_WORKSPACE_ID },
    data: {
      ...(parsed.data.isDialingPaused !== undefined
        ? { isDialingPaused: parsed.data.isDialingPaused }
        : {}),
      ...(parsed.data.maxDailyCalls !== undefined
        ? { maxDailyCalls: parsed.data.maxDailyCalls }
        : {}),
    },
    select: {
      id: true,
      isDialingPaused: true,
      maxDailyCalls: true,
    },
  });

  const configVersion = await bumpWorkspaceConfigVersion(DEFAULT_WORKSPACE_ID);
  logger.info("Workspace outbound dialing settings updated", {
    workspaceId: updated.id,
    configVersion,
    isDialingPaused: updated.isDialingPaused,
    maxDailyCalls: updated.maxDailyCalls,
  });

  return NextResponse.json({ ok: true, configVersion, ...updated });
}
