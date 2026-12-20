import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/db/prisma";

export async function POST(req: NextRequest) {
  try {
    const rawBody = await req.text();
    const payload = JSON.parse(rawBody || "{}") as {
      type?: string;
      data?: {
        customer?: { customer_id?: string };
        customer_id?: string;
      };
    };

    const customerId =
      payload.data?.customer?.customer_id || payload.data?.customer_id || null;

    if (customerId) {
      await prisma.companyProfile.upsert({
        where: { id: "default" },
        update: { dodoCustomerId: customerId },
        create: {
          id: "default",
          companyName: "Skyline Properties",
          projectName: "Emerald Enclave Phase 2",
          location: "Sohna Road, Gurgaon",
          priceRange: "2 BHK starting 92 Lakh, 3 BHK starting 1.15 Cr",
          brochureUrl: "https://orbitai.sultanx.dev/meta/twitter-card.jpg",
          mapsUrl: "https://maps.google.com/?q=Sohna+Road+Gurgaon",
          dodoCustomerId: customerId,
        },
      });
    }

    return NextResponse.json({ ok: true, eventType: payload.type ?? "unknown" });
  } catch (err) {
    console.error("[POST /api/webhooks/dodo] Error:", err);
    return NextResponse.json({ error: "Invalid Dodo webhook" }, { status: 400 });
  }
}
