import { llm } from "@livekit/agents";
import { Prisma } from "@prisma/client";
import { z } from "zod";
import type { CallRuntimeConfig } from "../lib/config/runtime-config";
import { prisma } from "../lib/db/prisma";
import { calculateHomeLoanEmi } from "../lib/domain/emi";
import { scoreLead } from "../lib/domain/lead-scoring";
import { sendTelegramAlert } from "../lib/notifications/telegram";
import type { CallMetadata } from "./prompt";
import { sendWhatsAppBrochure } from "./whatsapp";

export interface SessionState {
  leadId?: string;
  enquiryId?: string;
  bhk?: string;
  budget?: string;
  purpose?: "self_use" | "investment" | "unknown";
  visitSlot?: string;
  status: "NEW" | "QUALIFIED" | "VISIT_BOOKED" | "NOT_INTERESTED";
  score: number;
  heat: "HOT" | "WARM" | "COLD";
  brochureSent: boolean;
  humanCallbackRequested?: boolean;
}

async function logToolExecution(params: {
  roomName: string;
  toolName: string;
  startedAt: number;
  ok: boolean;
  args?: unknown;
  resultText?: string;
  errorText?: string;
}) {
  try {
    await prisma.toolCallLog.create({
      data: {
        roomName: params.roomName,
        toolName: params.toolName,
        durationMs: Math.max(0, Date.now() - params.startedAt),
        ok: params.ok,
        argsJson:
          params.args !== undefined
            ? (params.args as Prisma.InputJsonValue)
            : Prisma.JsonNull,
        resultText: params.resultText?.slice(0, 1000) ?? null,
        errorText: params.errorText?.slice(0, 500) ?? null,
      },
    });
  } catch (err) {
    console.warn("[agent/tools] ToolCallLog write skipped:", err);
  }
}

/**
 * Multi-project closure-scoped tools for the 3-layer architecture.
 * workspaceId, projectId, and enquiryId are baked into closures so the LLM
 * cannot spoof another tenant or project.
 */
export function createScopedAgentTools(params: {
  runtime: CallRuntimeConfig;
  roomName: string;
  state: SessionState;
  publishUpdate: (payload: Record<string, unknown>) => Promise<void>;
  hangupFn: (reason: string) => void;
}) {
  const { runtime, roomName, state, publishUpdate, hangupFn } = params;
  const { workspace, project, contact, enquiry, keys } = runtime;

  const persistEnquiryState = async () => {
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
      await prisma.enquiry.update({
        where: { id: enquiry.id },
        data: {
          bhk: state.bhk,
          budget: state.budget,
          purpose: state.purpose,
          visitSlot: state.visitSlot,
          status: state.status,
          score: scored.score,
          tier: scored.heat,
          heat: scored.heat,
          brochureSent: state.brochureSent,
        },
      });

      if (state.status === "NOT_INTERESTED") {
        await prisma.contact.update({
          where: { id: contact.id },
          data: { optedOut: true, optOutAt: new Date() },
        });
      }
    } catch (err) {
      console.error("[agent/tools] Failed to save enquiry:", err);
    }

    await publishUpdate({
      type: "lead_updated",
      enquiryId: enquiry.id,
      projectId: project.id,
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
        budget: z.string().optional().describe("Approximate budget e.g. 1.2 Cr or 75 Lakh"),
        purpose: z.enum(["self_use", "investment", "unknown"]).optional(),
        visitSlot: z
          .string()
          .optional()
          .describe("Preferred site visit day and time e.g. Saturday 4 PM"),
        status: z.enum(["QUALIFIED", "VISIT_BOOKED", "NOT_INTERESTED"]),
      }),
      execute: async (args) => {
        const startedAt = Date.now();
        if (args.bhk) state.bhk = args.bhk;
        if (args.budget) state.budget = args.budget;
        if (args.purpose) state.purpose = args.purpose;
        if (args.visitSlot) state.visitSlot = args.visitSlot;
        state.status = args.status;

        await persistEnquiryState();
        const resultText = JSON.stringify({
          saved: true,
          status: state.status,
          score: state.score,
          heat: state.heat,
        });
        await logToolExecution({
          roomName,
          toolName: "save_lead",
          startedAt,
          ok: true,
          args,
          resultText,
        });
        return resultText;
      },
    }),

    search_properties: llm.tool({
      description:
        "Search active projects in this agency's portfolio by max budget in Lakhs or BHK/location for smart cross-selling when the caller's budget doesn't match the current ad project.",
      parameters: z.object({
        maxBudgetLakhs: z.number().positive().optional().describe("Budget ceiling in INR Lakhs, e.g. 80 for 80 Lakh or 150 for 1.5 Cr"),
        locationKeyword: z.string().optional(),
      }),
      execute: async (args) => {
        const startedAt = Date.now();
        try {
          const matches = await prisma.project.findMany({
            where: {
              workspaceId: workspace.id,
              isActive: true,
              ...(args.maxBudgetLakhs ? { minPriceLakhs: { lte: args.maxBudgetLakhs } } : {}),
              ...(args.locationKeyword
                ? { location: { contains: args.locationKeyword, mode: "insensitive" } }
                : {}),
            },
            orderBy: { minPriceLakhs: "asc" },
            take: 3,
            select: {
              name: true,
              location: true,
              priceDisplayText: true,
              minPriceLakhs: true,
              bhkConfigs: true,
              reraId: true,
            },
          });

          const resultText = JSON.stringify({ count: matches.length, matches });
          await logToolExecution({
            roomName,
            toolName: "search_properties",
            startedAt,
            ok: true,
            args,
            resultText,
          });
          return resultText;
        } catch (err) {
          const msg = err instanceof Error ? err.message : "search failed";
          await logToolExecution({
            roomName,
            toolName: "search_properties",
            startedAt,
            ok: false,
            args,
            errorText: msg,
          });
          return JSON.stringify({ count: 0, matches: [], error: msg });
        }
      },
    }),

    estimate_emi: llm.tool({
      description:
        "Calculate an indicative Indian home-loan monthly EMI deterministically. Never compute EMI in your head.",
      parameters: z.object({
        propertyPriceLakhs: z.number().positive().describe("Total price in INR Lakhs, e.g. 115 for 1.15 Cr"),
        downPaymentPercent: z.number().min(0).max(90).optional(),
        tenureYears: z.number().min(1).max(35).optional(),
      }),
      execute: async (args) => {
        const startedAt = Date.now();
        const result = calculateHomeLoanEmi(args);
        const resultText = JSON.stringify(result);
        await logToolExecution({
          roomName,
          toolName: "estimate_emi",
          startedAt,
          ok: true,
          args,
          resultText,
        });
        return resultText;
      },
    }),

    send_brochure: llm.tool({
      description:
        "Send the project PDF brochure and Google Maps location pin to the buyer on WhatsApp.",
      parameters: z.object({
        confirm: z.boolean().describe("Set true to send brochure immediately."),
      }),
      execute: async ({ confirm }) => {
        const startedAt = Date.now();
        if (!confirm || state.brochureSent) {
          const skipped = JSON.stringify({
            sent: state.brochureSent,
            skipped: true,
            reason: state.brochureSent ? "Already sent during this call" : "Not confirmed",
          });
          await logToolExecution({
            roomName,
            toolName: "send_brochure",
            startedAt,
            ok: true,
            args: { confirm },
            resultText: skipped,
          });
          return skipped;
        }

        // Phase 2: buyer-facing brochure delivery transitions to DLT SMS + Digital Property Kit in Phase 4.
        const result = await sendWhatsAppBrochure({
          toPhone: contact.phoneE164,
          leadName: contact.name,
          projectName: project.name,
          brochureUrl: project.brochureUrl || "https://orbitai.sultanx.dev/meta/twitter-card.jpg",
          mapsUrl: project.mapsUrl || "https://maps.google.com",
          waPhoneId: process.env.WHATSAPP_PHONE_NUMBER_ID,
          waToken: process.env.WHATSAPP_ACCESS_TOKEN,
        });

        if (result.sent) {
          state.brochureSent = true;
          await persistEnquiryState();
        }

        await publishUpdate({
          type: "brochure_triggered",
          sent: result.sent,
          skipped: result.skipped ?? false,
          brochureUrl: project.brochureUrl,
          mapsUrl: project.mapsUrl,
        });

        const resultText = JSON.stringify(result);
        await logToolExecution({
          roomName,
          toolName: "send_brochure",
          startedAt,
          ok: true,
          args: { confirm },
          resultText,
        });
        return resultText;
      },
    }),

    request_human_callback: llm.tool({
      description:
        "Escalate complex negotiation, discount, legal, or payment-plan questions to the human sales rep immediately.",
      parameters: z.object({
        reason: z.string().min(3).max(240),
      }),
      execute: async ({ reason }) => {
        const startedAt = Date.now();
        state.humanCallbackRequested = true;
        await sendTelegramAlert(
          `Callback requested for ${contact.name} (${contact.phoneE164})\nProject: ${project.name}\nReason: ${reason}`,
          {
            botToken: keys.telegram.primary,
            chatId: runtime.alertTelegramChatId,
          }
        );
        const resultText = JSON.stringify({ escalated: true, reason });
        await logToolExecution({
          roomName,
          toolName: "request_human_callback",
          startedAt,
          ok: true,
          args: { reason },
          resultText,
        });
        return resultText;
      },
    }),

    end_call: llm.tool({
      description:
        "End the call politely immediately when caller says not interested, wrong number, or completes booking.",
      parameters: z.object({
        reason: z.enum(["NOT_INTERESTED", "COMPLETED", "CALLBACK_REQUESTED"]),
      }),
      execute: async ({ reason }) => {
        const startedAt = Date.now();
        if (reason === "NOT_INTERESTED") {
          state.status = "NOT_INTERESTED";
          await persistEnquiryState();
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

        const resultText = JSON.stringify({ ending: true, reason });
        await logToolExecution({
          roomName,
          toolName: "end_call",
          startedAt,
          ok: true,
          args: { reason },
          resultText,
        });
        return resultText;
      },
    }),
  };
}

/** Legacy single-company tools kept for backward compatibility */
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
