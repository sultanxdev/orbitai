export interface WhatsAppBrochureParams {
  toPhone: string;
  leadName: string;
  projectName: string;
  brochureUrl: string;
  mapsUrl: string;
  waPhoneId?: string | null;
  waToken?: string | null;
}

export async function sendWhatsAppBrochure(
  params: WhatsAppBrochureParams
): Promise<{ sent: boolean; skipped?: boolean; reason?: string }> {
  const phoneId = params.waPhoneId || process.env.WHATSAPP_PHONE_NUMBER_ID;
  const token = params.waToken || process.env.WHATSAPP_ACCESS_TOKEN;
  const templateName = process.env.WHATSAPP_TEMPLATE_NAME || "site_visit_brochure_v1";

  if (!phoneId || !token) {
    console.log("[whatsapp] Credentials not configured; skipping live send.");
    return { sent: false, skipped: true, reason: "WhatsApp credentials not configured" };
  }

  const cleanPhone = params.toPhone.replace(/[^\d]/g, "");
  if (!cleanPhone || cleanPhone.length < 10 || cleanPhone === "910000000000") {
    return { sent: false, skipped: true, reason: "No real phone number provided" };
  }

  const response = await fetch(`https://graph.facebook.com/v22.0/${phoneId}/messages`, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${token}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      messaging_product: "whatsapp",
      to: cleanPhone,
      type: "template",
      template: {
        name: templateName,
        language: { code: "en" },
        components: [
          {
            type: "header",
            parameters: [
              {
                type: "document",
                document: {
                  link: params.brochureUrl,
                  filename: `${params.projectName.replace(/\s+/g, "-")}.pdf`,
                },
              },
            ],
          },
          {
            type: "body",
            parameters: [
              { type: "text", text: params.leadName || "Sir/Ma'am" },
              { type: "text", text: params.projectName },
              { type: "text", text: params.mapsUrl },
            ],
          },
        ],
      },
    }),
  });

  if (!response.ok) {
    const errorText = await response.text();
    console.error("[whatsapp] Meta API error:", response.status, errorText);
    return { sent: false, reason: `Meta API ${response.status}` };
  }

  return { sent: true };
}
