import { NextRequest, NextResponse } from "next/server";
import DodoPayments from "dodopayments";
import { prisma } from "@/lib/db/prisma";

function extractCustomerId(event: unknown): string | null {
  if (!event || typeof event !== "object") return null;
  const data = (event as { data?: Record<string, unknown> }).data;
  if (!data || typeof data !== "object") return null;

  if (typeof data.customer_id === "string" && data.customer_id.trim()) {
    return data.customer_id.trim();
  }
  const customer = data.customer;
  if (customer && typeof customer === "object") {
    const nestedId = (customer as { customer_id?: unknown }).customer_id;
    if (typeof nestedId === "string" && nestedId.trim()) {
      return nestedId.trim();
    }
  }
  return null;
}

export async function POST(req: NextRequest) {
  const webhookKey = process.env.DODO_PAYMENTS_WEBHOOK_KEY?.trim();
  if (!webhookKey) {
    return NextResponse.json(
      { error: "DODO_PAYMENTS_WEBHOOK_KEY is not configured" },
      { status: 503 }
    );
  }

  try {
    const rawBody = await req.text();
    const webhookHeaders: Record<string, string> = {};
    for (const name of ["webhook-id", "webhook-timestamp", "webhook-signature"]) {
      const value = req.headers.get(name);
      if (value) webhookHeaders[name] = value;
    }

    if (
      !webhookHeaders["webhook-id"] ||
      !webhookHeaders["webhook-timestamp"] ||
      !webhookHeaders["webhook-signature"]
    ) {
      return NextResponse.json(
        { error: "Missing required Dodo webhook signature headers" },
        { status: 401 }
      );
    }

    const client = new DodoPayments({
      bearerToken: process.env.DODO_PAYMENTS_API_KEY?.trim() || "webhook-verify",
      webhookKey,
      environment:
        process.env.DODO_PAYMENTS_ENV === "live_mode" ? "live_mode" : "test_mode",
    });

    const event = client.webhooks.unwrap(rawBody, {
      headers: webhookHeaders,
      key: webhookKey,
    });

    const customerId = extractCustomerId(event);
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

    return NextResponse.json({
      ok: true,
      verified: true,
      eventType: event.type,
      customerLinked: Boolean(customerId),
    });
  } catch (err) {
    console.error("[POST /api/webhooks/dodo] Signature or payload error:", err);
    return NextResponse.json(
      { error: "Invalid Dodo webhook signature or payload" },
      { status: 401 }
    );
  }
}
