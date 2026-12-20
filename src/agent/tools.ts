import { llm } from "@livekit/agents";
import { z } from "zod";
import { prisma } from "../lib/db/prisma";
import { scoreLead } from "../lib/domain/lead-scoring";
import type { CallMetadata } from "./prompt";
import { sendWhatsAppBrochure } from "./whatsapp";

export interface SessionState {
  leadId?: string;
  bhk?: string;
  budget?: string;
  purpose?: "self_use" | "investment" | "unknown";
  visitSlot?: string;
  status: "NEW" | "QUALIFIED" | "VISIT_BOOKED" | "NOT_INTERESTED";
  score: number;
  heat: "HOT" | "WARM" | "COLD";
  brochureSent: boolean;
}

export function createAgentTools(params: {
  meta: CallMetadata;
  state: SessionState;
  publishUpdate: (payload: Record<string, unknown>) => Promise<void>;
  hangupFn: (reason: string) => void;
}) {
  const { meta, state, publishUpdate, hangupFn } = params;

  const persistLeadState = async () => {
    const scored = scoreLead({
      status: state.status,
      bhk: state.bhk,
      budget: state.budget,
      purpose: state.purpose,
      visitSlot: state.visitSlot,
      brochureSent: state.brochureSent,
    });
    state.score = scored.score;
    state.heat = scored.heat;

    try {
      if (state.leadId) {
        await prisma.lead.update({
          where: { id: state.leadId },
          data: {
            bhk: state.bhk,
            budget: state.budget,
            purpose: state.purpose,
            visitSlot: state.visitSlot,
            status: state.status,
            score: scored.score,
            heat: scored.heat,
            brochureSent: state.brochureSent,
          },
        });
      } else {
        const created = await prisma.lead.create({
          data: {
            name: meta.leadName || "Demo Caller",
            phone: meta.leadPhone || "+910000000000",
            source: meta.mode === "web_demo" ? "demo" : "outbound_sip",
            bhk: state.bhk,
            budget: state.budget,
            purpose: state.purpose,
            visitSlot: state.visitSlot,
            status: state.status,
            score: scored.score,
            heat: scored.heat,
            brochureSent: state.brochureSent,
          },
        });
        state.leadId = created.id;
      }
    } catch (err) {
      console.error("[agent/tools] Failed to save lead:", err);
    }

    await publishUpdate({
      type: "lead_updated",
      leadId: state.leadId,
      bhk: state.bhk,
      budget: state.budget,
      purpose: state.purpose,
      visitSlot: state.visitSlot,
      status: state.status,
      score: state.score,
      heat: state.heat,
    });
  };

  return {
    save_lead: llm.tool({
      description:
        "Save buyer qualification details (BHK, budget, purpose, site visit slot, status) and compute Hot/Warm/Cold score.",
      parameters: z.object({
        bhk: z.string().optional().describe("e.g. 2 BHK, 3 BHK, Plot"),
        budget: z.string().optional().describe("Approximate budget e.g. 1.2 Cr"),
        purpose: z.enum(["self_use", "investment", "unknown"]).optional(),
        visitSlot: z
          .string()
          .optional()
          .describe("Preferred site visit day and time e.g. Saturday 4 PM"),
        status: z.enum(["QUALIFIED", "VISIT_BOOKED", "NOT_INTERESTED"]),
      }),
      execute: async (args) => {
        if (args.bhk) state.bhk = args.bhk;
        if (args.budget) state.budget = args.budget;
        if (args.purpose) state.purpose = args.purpose;
        if (args.visitSlot) state.visitSlot = args.visitSlot;
        state.status = args.status;

        await persistLeadState();

        return JSON.stringify({
          saved: true,
          status: state.status,
          score: state.score,
          heat: state.heat,
        });
      },
    }),

    send_brochure: llm.tool({
      description:
        "Send the project PDF brochure and Google Maps location pin to the buyer on WhatsApp.",
      parameters: z.object({
        confirm: z.boolean().describe("Set true to send brochure immediately."),
      }),
      execute: async ({ confirm }) => {
        if (!confirm) {
          return JSON.stringify({ sent: false });
        }

        const result = await sendWhatsAppBrochure({
          toPhone: meta.leadPhone,
          leadName: meta.leadName,
          projectName: meta.projectName,
          brochureUrl: meta.brochureUrl,
          mapsUrl: meta.mapsUrl,
          waPhoneId: meta.waPhoneId,
          waToken: meta.waToken,
        });

        if (result.sent) {
          state.brochureSent = true;
          await persistLeadState();
        }

        await publishUpdate({
          type: "brochure_triggered",
          sent: result.sent,
          skipped: result.skipped ?? false,
          brochureUrl: meta.brochureUrl,
          mapsUrl: meta.mapsUrl,
        });

        return JSON.stringify(result);
      },
    }),

    end_call: llm.tool({
      description:
        "End the call politely immediately when caller says not interested, wrong number, or completes booking.",
      parameters: z.object({
        reason: z.enum(["NOT_INTERESTED", "COMPLETED", "CALLBACK_REQUESTED"]),
      }),
      execute: async ({ reason }) => {
        if (reason === "NOT_INTERESTED") {
          state.status = "NOT_INTERESTED";
          await persistLeadState();
        }

        await publishUpdate({
          type: "call_ending",
          reason,
          status: state.status,
          score: state.score,
          heat: state.heat,
        });

        setTimeout(() => {
          hangupFn(reason);
        }, 2500);

        return JSON.stringify({ ending: true, reason });
      },
    }),
  };
}
