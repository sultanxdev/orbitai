import { timingSafeEqual } from "node:crypto";
import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "@/lib/auth/session";
import { processDueScheduledCalls } from "@/lib/voice/call-queue";

function hasValidCronSecret(req: NextRequest): boolean {
  const secret = process.env.CRON_SECRET?.trim();
  const authHeader = req.headers.get("authorization")?.trim();
  if (!secret || !authHeader?.startsWith("Bearer ")) return false;

  const provided = authHeader.slice("Bearer ".length).trim();
  const a = Buffer.from(provided);
  const b = Buffer.from(secret);
  return a.length === b.length && timingSafeEqual(a, b);
}

export async function POST(req: NextRequest) {
  const authorizedByCron = hasValidCronSecret(req);
  if (!authorizedByCron) {
    const session = await getServerSession();
    if (!session) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }
  }

  try {
    const result = await processDueScheduledCalls({ limit: 20 });
    return NextResponse.json({ ok: true, ...result });
  } catch (err) {
    console.error("[POST /api/calls/queue/process] Error:", err);
    return NextResponse.json(
      { error: "Failed to process scheduled call queue" },
      { status: 500 }
    );
  }
}
