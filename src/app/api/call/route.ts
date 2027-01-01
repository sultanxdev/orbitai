import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/db/prisma";
import { ensureDefaultWorkspace } from "@/lib/config/runtime-config";
import { dispatchOutboundSipCall } from "@/lib/voice/livekit";
import { getServerSession } from "@/lib/auth/session";
import { decryptSecret } from "@/lib/security/crypto";
import {
  getIstClock,
  isLeadWithinSevenDays,
  isWithinIstCallingWindow,
} from "@/lib/domain/time-guard";

const schema = z.object({ leadId: z.string().min(1) });

export async function POST(req: NextRequest) {
  try {
    const session = await getServerSession();
    if (!session) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const parsed = schema.safeParse(await req.json());
    if (!parsed.success) {
      return NextResponse.json({ error: "leadId is required" }, { status: 400 });
    }

    const [workspace, lead, profile] = await Promise.all([
      ensureDefaultWorkspace(),
      prisma.lead.findUnique({ where: { id: parsed.data.leadId } }),
      prisma.companyProfile.findUnique({ where: { id: "default" } }),
    ]);

    if (workspace.isDialingPaused) {
      return NextResponse.json(
        {
          ok: false,
          reason: "Global outbound kill switch is active. Resume dialing in the dashboard header to place calls.",
        },
        { status: 409 }
      );
    }

    if (!lead) return NextResponse.json({ error: "Lead not found" }, { status: 404 });
    if (!profile) return NextResponse.json({ error: "Company profile missing" }, { status: 400 });

    if (lead.status === "NOT_INTERESTED") {
      return NextResponse.json(
        { ok: false, reason: "Lead opted out (NOT_INTERESTED)." },
        { status: 409 }
      );
    }

    if (!isLeadWithinSevenDays(lead.createdAt)) {
      return NextResponse.json(
        { ok: false, reason: "TRAI guard: Lead enquiry is older than 7 days." },
        { status: 409 }
      );
    }

    if (!isWithinIstCallingWindow()) {
      return NextResponse.json(
        {
          ok: false,
          reason: "TRAI guard: Calls allowed only between 09:00 and 20:45 IST.",
          currentIstTime: getIstClock().formatted,
        },
        { status: 409 }
      );
    }

    if (!profile.sipTrunkId) {
      return NextResponse.json(
        {
          ok: false,
          reason: "Add your LiveKit SIP Trunk ID in Property Data before placing phone calls.",
        },
        { status: 400 }
      );
    }

    const result = await dispatchOutboundSipCall({
      sipTrunkId: profile.sipTrunkId,
      leadId: lead.id,
      leadName: lead.name,
      phone: lead.phone,
      metadata: {
        leadId: lead.id,
        leadName: lead.name,
        leadPhone: lead.phone,
        companyName: profile.companyName,
        projectName: profile.projectName,
        location: profile.location,
        priceRange: profile.priceRange,
        configurations: profile.configurations,
        amenities: profile.amenities,
        brochureUrl: profile.brochureUrl,
        mapsUrl: profile.mapsUrl,
        agentName: profile.agentName,
        ownerAlertEmail: profile.ownerAlertEmail,
        waPhoneId: profile.waPhoneId,
        waToken: decryptSecret(profile.waToken),
        ratePerMinuteInr: profile.ratePerMinuteInr,
        mode: "sip",
      },
    });

    return NextResponse.json({ ok: true, roomName: result.roomName });
  } catch (err) {
    console.error("[POST /api/call] Error:", err);
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Failed to dispatch call" },
      { status: 500 }
    );
  }
}
