import { randomBytes } from "node:crypto";
import { NextResponse } from "next/server";
import { prisma } from "@/lib/db/prisma";
import { getServerSession } from "@/lib/auth/session";

export async function POST() {
  const session = await getServerSession();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const newKey = `orb_${randomBytes(20).toString("hex")}`;
  const profile = await prisma.companyProfile.update({
    where: { id: "default" },
    data: { webhookApiKey: newKey },
    select: { webhookApiKey: true },
  });

  return NextResponse.json({ ok: true, webhookApiKey: profile.webhookApiKey });
}
