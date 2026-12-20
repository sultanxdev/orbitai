import DodoPayments from "dodopayments";

export function getDodoClient(): DodoPayments | null {
  const bearerToken = process.env.DODO_PAYMENTS_API_KEY?.trim();
  if (!bearerToken) return null;

  return new DodoPayments({
    bearerToken,
    environment:
      process.env.DODO_PAYMENTS_ENV === "live_mode" ? "live_mode" : "test_mode",
  });
}

export async function reportCallUsageToDodo(params: {
  eventId: string;
  customerId?: string | null;
  minutes: number;
  roomName: string;
  direction: string;
}): Promise<{ reported: boolean; skipped?: boolean; reason?: string }> {
  const client = getDodoClient();
  const customerId =
    params.customerId?.trim() || process.env.DODO_DEFAULT_CUSTOMER_ID?.trim();
  const eventName = process.env.DODO_METER_EVENT_NAME?.trim() || "call.minute";

  if (!client || !customerId) {
    return {
      reported: false,
      skipped: true,
      reason: !client
        ? "DODO_PAYMENTS_API_KEY not configured"
        : "No Dodo customerId attached",
    };
  }

  try {
    await client.usageEvents.ingest({
      events: [
        {
          event_id: params.eventId,
          customer_id: customerId,
          event_name: eventName,
          timestamp: new Date().toISOString(),
          metadata: {
            minutes: params.minutes,
            room_name: params.roomName,
            direction: params.direction,
          },
        },
      ],
    });
    return { reported: true };
  } catch (err) {
    console.error("[dodo] usageEvents.ingest failed:", err);
    return {
      reported: false,
      reason: err instanceof Error ? err.message : "Dodo ingest error",
    };
  }
}

export async function createDodoUsageCheckout(params: {
  customerEmail: string;
  customerName: string;
  returnUrl: string;
}): Promise<{ checkoutUrl: string } | { error: string }> {
  const client = getDodoClient();
  const productId = process.env.DODO_PRODUCT_ID?.trim();

  if (!client || !productId) {
    return {
      error: "Configure DODO_PAYMENTS_API_KEY and DODO_PRODUCT_ID in environment.",
    };
  }

  const session = await client.checkoutSessions.create({
    product_cart: [{ product_id: productId, quantity: 1 }],
    customer: {
      email: params.customerEmail,
      name: params.customerName,
    },
    return_url: params.returnUrl,
  });

  if (!session.checkout_url) {
    return { error: "Dodo Payments did not return a checkout URL." };
  }

  return { checkoutUrl: session.checkout_url };
}
