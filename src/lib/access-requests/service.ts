import { z } from "zod";

export const accessRequestSchema = z.object({
  name: z.string().trim().min(2, "Name must be at least 2 characters.").max(100),
  phone: z.string().trim().min(8, "Enter a valid phone number.").max(20),
  email: z.string().trim().email("Enter a valid email address.").max(150),
  companyName: z.string().trim().min(2, "Company name is required.").max(120),
  city: z.string().trim().max(80).optional(),
  monthlyLeadVolume: z.string().trim().max(60).optional(),
  notes: z.string().trim().max(1000).optional(),
  website: z.string().optional(), // hidden honeypot anti-spam field
});

export type AccessRequestInput = z.infer<typeof accessRequestSchema>;

export interface AccessRequestDeps {
  save: (data: {
    name: string;
    phone: string;
    email: string;
    companyName: string;
    city: string | null;
    monthlyLeadVolume: string | null;
    notes: string | null;
  }) => Promise<{ id: string }>;
  sendTelegram: (message: string) => Promise<unknown>;
  sendEmail: (data: {
    name: string;
    phone: string;
    email: string;
    companyName: string;
    city: string | null;
    monthlyLeadVolume: string | null;
    notes: string | null;
  }) => Promise<unknown>;
}

export async function handleAccessRequestSubmission(
  rawBody: unknown,
  deps: AccessRequestDeps
): Promise<
  | { status: 200; body: { ok: true; ignored?: true } }
  | { status: 201; body: { ok: true; id: string } }
  | { status: 400; body: { error: string; details?: unknown } }
> {
  const parsed = accessRequestSchema.safeParse(rawBody);
  if (!parsed.success) {
    return {
      status: 400,
      body: {
        error: "Please fill all required fields correctly.",
        details: parsed.error.flatten(),
      },
    };
  }

  // Honeypot triggered — silently acknowledge without persisting or alerting
  if (parsed.data.website && parsed.data.website.trim().length > 0) {
    return { status: 200, body: { ok: true, ignored: true } };
  }

  const normalized = {
    name: parsed.data.name,
    phone: parsed.data.phone,
    email: parsed.data.email,
    companyName: parsed.data.companyName,
    city: parsed.data.city || null,
    monthlyLeadVolume: parsed.data.monthlyLeadVolume || null,
    notes: parsed.data.notes || null,
  };

  const saved = await deps.save(normalized);

  await Promise.allSettled([
    deps.sendTelegram(
      [
        "New OrbitAI Access Request",
        `Name: ${normalized.name}`,
        `Company: ${normalized.companyName}`,
        `Phone: ${normalized.phone}`,
        `Email: ${normalized.email}`,
        normalized.city ? `City: ${normalized.city}` : null,
        normalized.monthlyLeadVolume
          ? `Volume: ${normalized.monthlyLeadVolume}`
          : null,
        normalized.notes ? `Notes: ${normalized.notes}` : null,
      ]
        .filter(Boolean)
        .join("\n")
    ),
    deps.sendEmail(normalized),
  ]);

  return { status: 201, body: { ok: true, id: saved.id } };
}
