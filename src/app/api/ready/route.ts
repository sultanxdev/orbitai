import { NextResponse } from "next/server";
import { prisma } from "@/lib/db/prisma";

export async function GET() {
  try {
    await prisma.$queryRaw`SELECT 1`;
    return NextResponse.json({
      status: "ready",
      service: "orbitai",
      checks: { database: "ok" },
    });
  } catch {
    return NextResponse.json(
      {
        status: "degraded",
        service: "orbitai",
        checks: { database: "unreachable" },
      },
      { status: 503 }
    );
  }
}
