import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import {
  DEFAULT_WORKSPACE_ID,
  ensureDefaultWorkspace,
  loadWorkspaceKeys,
} from "@/lib/config/runtime-config";
import { prisma } from "@/lib/db/prisma";
import { sendAccessRequestEmail } from "@/lib/email/resend";
import { sendTelegramAlert } from "@/lib/notifications/telegram";
import { DistributedRateLimiter } from "@/lib/security/rate-limit";

const requestLimiter = new DistributedRateLimiter({
  namespace: "access-request",
  maxRequests: 5,
  windowMs: 60 * 60 * 1000,
});

const requestSchema = z.object({
  name: z.string().trim().min(2).max(100),
  email: z.string().trim().email().max(150),
  phone: z.string().trim().min(8).max(20),
  company: z.string().trim().min(2).max(120),
  city: z.string().trim().max(80).optional(),
  monthlyLeads: z.string().trim().max(60).optional(),
  message: z.string().trim().max(1000).optional(),
  website: z.string().optional(), // honeypot
});

export async function POST(req: NextRequest) {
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

    const parsed = requestSchema.safeParse(await req.json());
    if (!parsed.success) {
      return NextResponse.json(
        { error: "Please fill all required fields correctly.", details: parsed.error.flatten() },
        { status: 400 }
      );
    }

    // Silent honeypot reject
    if (parsed.data.website && parsed.data.website.trim().length > 0) {
      return NextResponse.json({ ok: true });
    }

    const workspace = await ensureDefaultWorkspace();
    const keys = await loadWorkspaceKeys(DEFAULT_WORKSPACE_ID);

    const record = await prisma.accessRequest.create({
      data: {
        workspaceId: workspace.id,
        name: parsed.data.name,
        email: parsed.data.email,
        phone: parsed.data.phone,
        company: parsed.data.company,
        city: parsed.data.city || null,
        monthlyLeads: parsed.data.monthlyLeads || null,
        message: parsed.data.message || null,
        status: "NEW",
      },
    });

    if (workspace.ownerAlertEmail) {
      await sendAccessRequestEmail({
        to: workspace.ownerAlertEmail,
        name: record.name,
        email: record.email,
        phone: record.phone,
        company: record.company,
        city: record.city,
        monthlyLeads: record.monthlyLeads,
        message: record.message,
        apiKey: keys.resend.primary,
      }).catch((err) => console.warn("[request-access] Email alert failed:", err));
    }

    await sendTelegramAlert({
      botToken: keys.telegram.primary,
      chatId: workspace.ownerTelegramChatId,
      text: `New OrbitAI Request Access\nName: ${record.name}\nCompany: ${record.company}\nPhone: ${record.phone}\nEmail: ${record.email}\nCity: ${record.city || "—"}`,
    });

    const ownerWaDigits = (
      workspace.ownerWhatsAppNumber ||
      process.env.OWNER_WHATSAPP_NUMBER ||
      ""
    ).replace(/[^\d]/g, "");

    const waText = encodeURIComponent(
      `Hi Sultan, I submitted an OrbitAI access request.\nName: ${record.name}\nCompany: ${record.company}\nPhone: ${record.phone}\nCity: ${record.city || "India"}`
    );
    const whatsappUrl = ownerWaDigits ? `https://wa.me/${ownerWaDigits}?text=${waText}` : null;

    return NextResponse.json({ ok: true, id: record.id, whatsappUrl }, { status: 201 });
  } catch (err) {
    console.error("[POST /api/request-access] Error:", err);
    return NextResponse.json({ error: "Could not submit request" }, { status: 500 });
  }
}
