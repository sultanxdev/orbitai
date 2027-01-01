import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { getServerSession } from "@/lib/auth/session";
import { DEFAULT_WORKSPACE_ID, ensureDefaultWorkspace } from "@/lib/config/runtime-config";
import { prisma } from "@/lib/db/prisma";
import { checkDemoRateLimit } from "@/lib/security/rate-limit";
import { dispatchScopedBrowserDemoToken } from "@/lib/voice/livekit";

const schema = z.object({
  callerName: z.string().trim().max(80).optional(),
  projectId: z.string().trim().optional(),
});

export async function POST(req: NextRequest) {
  try {
    const publicDemoEnabled =
      process.env.ENABLE_PUBLIC_LIVE_DEMO?.trim().toLowerCase() === "true";

    if (!publicDemoEnabled) {
      const session = await getServerSession();
      if (!session) {
        return NextResponse.json(
          {
            error:
              "Live browser voice demo is restricted to workspace owners. Please submit a request via /request-access.",
          },
          { status: 403 }
        );
      }
    }

    const ip =
      req.headers.get("cf-connecting-ip")?.trim() ||
      req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ||
      "local";

    const limit = await checkDemoRateLimit(ip);
    if (!limit.allowed) {
      return NextResponse.json(
        { error: "Rate limit reached (max 10 demo calls/hour)." },
        {
          status: 429,
          headers: {
            "Retry-After": String(Math.max(1, Math.ceil((limit.resetAt - Date.now()) / 1000))),
          },
        }
      );
    }

    const parsed = schema.safeParse(await req.json().catch(() => ({})));
    const callerName =
      parsed.success && parsed.data.callerName ? parsed.data.callerName : "Demo Buyer";

    const workspace = await ensureDefaultWorkspace();
    let project = parsed.success && parsed.data.projectId
      ? await prisma.project.findFirst({
          where: { id: parsed.data.projectId, workspaceId: workspace.id },
        })
      : await prisma.project.findFirst({
          where: { workspaceId: workspace.id, isActive: true, isDefaultFallback: true },
        });

    if (!project) {
      project = await prisma.project.create({
        data: {
          workspaceId: workspace.id,
          name: "Emerald Enclave Phase 2",
          slug: "emerald-enclave-phase-2",
          isActive: true,
          isDefaultFallback: true,
          location: "Sohna Road, Gurgaon",
          bhkConfigs: ["2 BHK", "3 BHK"],
          priceDisplayText: "2 BHK starting 92 Lakh, 3 BHK starting 1.15 Cr",
        },
      });
    }

    const contact = await prisma.contact.upsert({
      where: {
        workspaceId_phoneE164: { workspaceId: workspace.id, phoneE164: "+910000000000" },
      },
      update: { name: callerName },
      create: {
        workspaceId: workspace.id,
        phoneE164: "+910000000000",
        name: callerName,
      },
    });

    const enquiry = await prisma.enquiry.create({
      data: {
        workspaceId: workspace.id,
        contactId: contact.id,
        projectId: project.id,
        source: "demo",
        status: "NEW",
        score: 10,
        heat: "COLD",
      },
    });

    const session = await dispatchScopedBrowserDemoToken({
      callerName,
      metadata: {
        workspaceId: workspace.id,
        projectId: project.id,
        enquiryId: enquiry.id,
        contactId: contact.id,
        mode: "web_demo",
      },
    });

    return NextResponse.json(session);
  } catch (err) {
    console.error("[POST /api/demo-token] Error:", err);
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Could not start demo call" },
      { status: 500 }
    );
  }
}
