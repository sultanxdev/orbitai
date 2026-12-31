import { z } from "zod";

const standardLeadSchema = z.object({
  externalLeadId: z.string().trim().min(1).optional(),
  name: z.string().trim().min(1),
  phone: z.string().trim().min(8),
  source: z.string().trim().optional(),
  enquiryCreatedAt: z.string().datetime().optional(),
  triggerCall: z.boolean().optional(),
});

const googleAdsLeadSchema = z.object({
  lead_id: z.string().trim().min(1),
  google_key: z.string().trim().optional(),
  user_column_data: z.array(
    z.object({
      column_id: z.string(),
      string_value: z.string().optional(),
    })
  ),
  api_version: z.string().optional(),
  is_test: z.boolean().optional(),
});

export interface ParsedLeadWebhook {
  externalLeadId?: string;
  name: string;
  phone: string;
  source: string;
  enquiryCreatedAt?: string;
  triggerCall: boolean;
  googleKey?: string;
}

export function parseLeadWebhookPayload(raw: unknown): ParsedLeadWebhook | null {
  if (!raw || typeof raw !== "object") return null;

  // 1) Try standard Orbit AI / Meta / website form JSON
  const standard = standardLeadSchema.safeParse(raw);
  if (standard.success) {
    return {
      externalLeadId: standard.data.externalLeadId,
      name: standard.data.name,
      phone: standard.data.phone,
      source: standard.data.source || "meta_lead_ad",
      enquiryCreatedAt: standard.data.enquiryCreatedAt,
      triggerCall: standard.data.triggerCall !== false,
    };
  }

  // 2) Try Google Ads Lead Form Extension webhook JSON
  const gads = googleAdsLeadSchema.safeParse(raw);
  if (gads.success) {
    const getCol = (ids: string[]) =>
      gads.data.user_column_data
        .find((c) => ids.includes(c.column_id.toUpperCase()))
        ?.string_value?.trim();

    const phone = getCol(["PHONE_NUMBER", "PHONE"]);
    if (!phone) return null;

    const fullName =
      getCol(["FULL_NAME", "NAME"]) ||
      [getCol(["FIRST_NAME"]), getCol(["LAST_NAME"])].filter(Boolean).join(" ") ||
      "Property Buyer";

    return {
      externalLeadId: `gads_${gads.data.lead_id}`,
      name: fullName,
      phone,
      source: "google_ads",
      triggerCall: !gads.data.is_test,
      googleKey: gads.data.google_key,
    };
  }

  return null;
}
