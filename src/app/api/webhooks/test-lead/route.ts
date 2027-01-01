import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { getServerSession } from "@/lib/auth/session";
import { DEFAULT_WORKSPACE_ID, ensureDefaultWorkspace } from "@/lib/config/runtime-config";
import { prisma } from "@/lib/db/prisma";
import { normalizeIndianPhone } from "@/lib/domain/time-guard";

const testLeadSchema = z.object({
  name: z.string().trim().min(1).max(100),
  phone: z.string().trim().min(8).max(20),
  metaFormId: z.string().trim().max(100).optional(),
  triggerCall: z.boolean().optional(),
});

export async function POST(req: NextRequest) {
  const session = await getServerSession();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const parsed = testLeadSchema.safeParse(await req.json().catch(() => null));
  if (!parsed.success) {
    return NextResponse.json(
      { error: "Provide a valid name and Indian mobile number." },
      { status: 400 }
    );
  }

  const phoneE164 = normalizeIndianPhone(parsed.data.phone);
  if (!phoneE164) {
    return NextResponse.json(
      { error: "Phone must be a valid Indian 10-digit or +91 number." },
      { status: 400 }
    );
  }

  await ensureDefaultWorkspace();
  const event = await prisma.webhookEvent.create({
    data: {
      workspaceId: DEFAULT_WORKSPACE_ID,
      source: "test",
      metaFormId: parsed.data.metaFormId?.trim() || null,
      externalEventId: `test_${Date.now()}`,
      status: "PENDING",
      payloadJson: {
        name: parsed.data.name,
        phone: phoneE164,
        metaFormId: parsed.data.metaFormId?.trim() || undefined,
        triggerCall: Boolean(parsed.data.triggerCall),
      },
    },
    select: { id: true, status: true, createdAt: true },
  });

  return NextResponse.json(
    {
      ok: true,
      event,
      message: "Test lead queued as WebhookEvent(PENDING) for the Node.js worker.",
    },
    { status: 201 }
  );
}
