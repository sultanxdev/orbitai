import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { handleAccessRequestSubmission } from "@/lib/access-requests/service";
import { getServerSession } from "@/lib/auth/session";
import {
  DEFAULT_WORKSPACE_ID,
  ensureDefaultWorkspace,
  loadWorkspaceKeys,
} from "@/lib/config/runtime-config";
import { prisma } from "@/lib/db/prisma";
import { sendAccessRequestEmail } from "@/lib/email/resend";
import { sendTelegramAlert } from "@/lib/notifications/telegram";
import { logger } from "@/lib/observability/logger";
import { DistributedRateLimiter } from "@/lib/security/rate-limit";

const requestLimiter = new DistributedRateLimiter({
  namespace: "access-requests",
  maxRequests: 5,
  windowMs: 60 * 60 * 1000,
});

const patchSchema = z.object({
  id: z.string().min(1),
  status: z.enum(["NEW", "CONTACTED", "QUALIFIED", "ARCHIVED"]),
});

export async function POST(req: NextRequest) {
  const requestId = req.headers.get("cf-ray") || crypto.randomUUID();
  const log = logger.child({ requestId });

  try {
    const ip =
      req.headers.get("cf-connecting-ip")?.trim() ||
      req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ||
      "local";

    const limit = await requestLimiter.check(ip);
    if (!limit.allowed) {
      return NextResponse.json(
        { error: "Too many requests. Please try again later." },
        { status: 429 }
      );
    }

    const rawBody = await req.json().catch(() => null);
    const workspace = await ensureDefaultWorkspace();
    const keys = await loadWorkspaceKeys(DEFAULT_WORKSPACE_ID);

    const result = await handleAccessRequestSubmission(rawBody, {
      save: async (data) =>
        prisma.accessRequest.create({
          data: {
            workspaceId: workspace.id,
            ...data,
            status: "NEW",
          },
          select: { id: true },
        }),
      sendTelegram: (message) =>
        sendTelegramAlert(message, {
          botToken: keys.telegram.primary,
          chatId: workspace.ownerTelegramChatId,
        }),
      sendEmail: async (data) => {
        if (!workspace.ownerAlertEmail) return { skipped: true };
        return sendAccessRequestEmail({
          to: workspace.ownerAlertEmail,
          ...data,
          apiKey: keys.resend.primary,
        });
      },
    });

    if (result.status === 201) {
      log.info("Access request created", { accessRequestId: result.body.id });
    }

    return NextResponse.json(result.body, { status: result.status });
  } catch (err) {
    log.error("Failed to process access request", {
      error: err instanceof Error ? err.message : "unknown",
    });
    return NextResponse.json({ error: "Could not submit request" }, { status: 500 });
  }
}

export async function GET() {
  const session = await getServerSession();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  await ensureDefaultWorkspace();
  const requests = await prisma.accessRequest.findMany({
    where: { workspaceId: DEFAULT_WORKSPACE_ID },
    orderBy: { createdAt: "desc" },
    take: 200,
  });

  return NextResponse.json({ requests });
}

export async function PATCH(req: NextRequest) {
  const session = await getServerSession();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const parsed = patchSchema.safeParse(await req.json().catch(() => null));
  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid update payload" }, { status: 400 });
  }

  const updated = await prisma.accessRequest.update({
    where: { id: parsed.data.id },
    data: { status: parsed.data.status },
  });

  return NextResponse.json({ ok: true, request: updated });
}
