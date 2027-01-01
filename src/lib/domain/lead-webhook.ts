import { z } from "zod";

const standardLeadSchema = z.object({
  externalLeadId: z.string().trim().min(1).optional(),
  name: z.string().trim().min(1),
  phone: z.string().trim().min(8),
  source: z.string().trim().optional(),
  enquiryCreatedAt: z.string().datetime().optional(),
  triggerCall: z.boolean().optional(),
  metaFormId: z.string().trim().min(1).optional(),
  metaPageId: z.string().trim().min(1).optional(),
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

const metaLeadgenWebhookSchema = z.object({
  object: z.literal("page"),
  entry: z.array(
    z.object({
      id: z.string().optional(),
      time: z.number().optional(),
      changes: z.array(
        z.object({
          field: z.string(),
          value: z.object({
            leadgen_id: z.union([z.string(), z.number()]),
            form_id: z.union([z.string(), z.number()]).optional(),
            page_id: z.union([z.string(), z.number()]).optional(),
            created_time: z.number().optional(),
            ad_id: z.union([z.string(), z.number()]).optional(),
            adgroup_id: z.union([z.string(), z.number()]).optional(),
          }),
        })
      ),
    })
  ),
});

export interface ParsedLeadWebhook {
  externalLeadId?: string;
  name: string;
  phone: string;
  source: string;
  enquiryCreatedAt?: string;
  triggerCall: boolean;
  googleKey?: string;
  metaFormId?: string;
  metaPageId?: string;
}

export interface MetaLeadgenEvent {
  leadgenId: string;
  formId: string;
  pageId: string;
  createdAt?: string;
  adId?: string;
}

export function parseMetaLeadgenEvents(raw: unknown): MetaLeadgenEvent[] {
  const parsed = metaLeadgenWebhookSchema.safeParse(raw);
  if (!parsed.success) return [];

  const events: MetaLeadgenEvent[] = [];
  for (const entry of parsed.data.entry) {
    for (const change of entry.changes) {
      if (change.field !== "leadgen") continue;
      const v = change.value;
      events.push({
        leadgenId: String(v.leadgen_id),
        formId: v.form_id ? String(v.form_id) : "unknown_form",
        pageId: v.page_id ? String(v.page_id) : entry.id || "unknown_page",
        createdAt: v.created_time
          ? new Date(v.created_time * 1000).toISOString()
          : undefined,
        adId: v.ad_id ? String(v.ad_id) : undefined,
      });
    }
  }
  return events;
}

export async function fetchMetaLeadDetails(params: {
  leadgenId: string;
  pageAccessToken: string;
  fieldMap?: Record<string, string> | null;
}): Promise<{
  name: string;
  phone: string;
  email?: string;
  bhk?: string;
  budget?: string;
  rawFields: Record<string, string>;
} | null> {
  const url = `https://graph.facebook.com/v22.0/${encodeURIComponent(
    params.leadgenId
  )}?fields=field_data,created_time&access_token=${encodeURIComponent(
    params.pageAccessToken
  )}`;

  const res = await fetch(url);
  if (!res.ok) {
    const errText = await res.text().catch(() => "");
    throw new Error(`Meta Graph API HTTP ${res.status}: ${errText.slice(0, 200)}`);
  }

  const data = (await res.json()) as {
    field_data?: Array<{ name: string; values?: string[] }>;
  };

  const rawFields: Record<string, string> = {};
  for (const item of data.field_data ?? []) {
    const value = item.values?.[0]?.trim();
    if (value) rawFields[item.name.toLowerCase()] = value;
  }

  const mapKey = (logical: string, fallbacks: string[]) => {
    const customKey = params.fieldMap?.[logical]?.toLowerCase();
    if (customKey && rawFields[customKey]) return rawFields[customKey];
    for (const key of fallbacks) {
      if (rawFields[key]) return rawFields[key];
    }
    return undefined;
  };

  const phone = mapKey("phone", ["phone_number", "phone", "mobile", "whatsapp_number"]);
  if (!phone) return null;

  const fullName =
    mapKey("name", ["full_name", "name"]) ||
    [rawFields.first_name, rawFields.last_name].filter(Boolean).join(" ") ||
    "Property Buyer";

  return {
    name: fullName,
    phone,
    email: mapKey("email", ["email", "work_email"]),
    bhk: mapKey("bhk", ["bhk", "configuration", "bhk_preference", "property_type"]),
    budget: mapKey("budget", ["budget", "price_range", "approx_budget"]),
    rawFields,
  };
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
      metaFormId: standard.data.metaFormId,
      metaPageId: standard.data.metaPageId,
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
