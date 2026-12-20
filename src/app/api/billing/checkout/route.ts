import { NextResponse } from "next/server";
import { createDodoUsageCheckout } from "@/lib/billing/dodo";
import { getServerSession } from "@/lib/auth/session";

export async function POST() {
  const session = await getServerSession();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const appUrl = process.env.NEXT_PUBLIC_APP_URL || "https://orbitai.sultanx.dev";
  const result = await createDodoUsageCheckout({
    customerEmail: session.user.email,
    customerName: session.user.name || "Orbit AI Owner",
    returnUrl: `${appUrl}/dashboard/billing?checkout=success`,
  });

  if ("error" in result) {
    return NextResponse.json({ error: result.error }, { status: 400 });
  }

  return NextResponse.json({ checkoutUrl: result.checkoutUrl });
}
