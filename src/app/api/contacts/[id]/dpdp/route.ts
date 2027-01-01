import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "@/lib/auth/session";
import { prisma } from "@/lib/db/prisma";
import { logger } from "@/lib/observability/logger";

/**
 * DPDP Right-to-Erasure ("Delete Lead Data") endpoint:
 * Deletes a Contact + cascades Enquiries, Calls, Transcripts, ScheduledCalls,
 * and scrubs matching ToolCallLog rows for compliance.
 */
export async function DELETE(
  _req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const session = await getServerSession();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { id } = await context.params;
  const contact = await prisma.contact.findUnique({
    where: { id },
    include: { enquiries: { select: { id: true } } },
  });

  if (!contact) {
    return NextResponse.json({ error: "Contact not found" }, { status: 404 });
  }

  const enquiryIds = contact.enquiries.map((e) => e.id);
  const calls = enquiryIds.length
    ? await prisma.call.findMany({
        where: { enquiryId: { in: enquiryIds } },
        select: { id: true, roomName: true },
      })
    : [];

  await prisma.$transaction(async (tx) => {
    if (calls.length > 0) {
      await tx.toolCallLog.deleteMany({
        where: { roomName: { in: calls.map((c) => c.roomName) } },
      });
      await tx.call.deleteMany({ where: { id: { in: calls.map((c) => c.id) } } });
    }
    await tx.contact.delete({ where: { id: contact.id } });
  });

  logger.info("DPDP contact erasure completed", {
    contactId: contact.id,
    deletedEnquiries: enquiryIds.length,
    deletedCalls: calls.length,
  });

  return NextResponse.json({
    ok: true,
    deletedEnquiries: enquiryIds.length,
    deletedCalls: calls.length,
  });
}
