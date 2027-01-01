import { llm } from "@livekit/agents";
import { Prisma } from "@prisma/client";
import { z } from "zod";
import {
  bookSiteVisitService,
  checkSiteVisitSlotsService,
  estimateEmiService,
  requestHumanCallbackService,
  runToolWithGuard,
  searchPropertiesService,
  sendPropertyKitService,
  type ToolScope,
} from "../lib/agent-tools/services";
import type { CallRuntimeConfig } from "../lib/config/runtime-config";
import { prisma } from "../lib/db/prisma";
import { scoreLead } from "../lib/domain/lead-scoring";
import { buildPropertyKitUrl } from "../lib/notifications/property-kit-token";
import { deliverPropertyKit } from "../lib/notifications/router";
import { searchProjectKnowledge } from "../lib/rag/search";
import type { CallMetadata } from "./prompt";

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
 * workspaceId, projectId, enquiryId, and contactId are baked into closures so
 * the LLM cannot spoof another tenant or project.
 */
export function createScopedAgentTools(params: {
  runtime: CallRuntimeConfig;
  roomName: string;
  state: SessionState;
  publishUpdate: (payload: Record<string, unknown>) => Promise<void>;
  hangupFn: (reason: string) => void;
  speakFiller?: (text: string) => void;
}) {
  const { runtime, roomName, state, publishUpdate, hangupFn, speakFiller } = params;
  const { workspace, project, contact, enquiry, keys } = runtime;

  const scope: ToolScope = {
    workspaceId: workspace.id,
    projectId: project.id,
    projectSlug: project.slug,
    projectName: project.name,
    enquiryId: enquiry.id,
    contactId: contact.id,
    contactName: contact.name,
    contactPhone: contact.phoneE164,
    alertEmail: runtime.alertEmail,
    alertTelegramChatId: runtime.alertTelegramChatId,
    keys,
  };

  const triggerFiller = () => speakFiller?.("Ek second, main check karke batati hoon.");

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

  const runLogged = async <T>(
    toolName: string,
    args: unknown,
    fn: () => Promise<T>
  ): Promise<string> => {
    const startedAt = Date.now();
    try {
      const value = await runToolWithGuard(fn, {
        timeoutMs: 2500,
        fillerDelayMs: 500,
        onSlow: triggerFiller,
      });
      const resultText = JSON.stringify(value);
      await logToolExecution({ roomName, toolName, startedAt, ok: true, args, resultText });
      return resultText;
    } catch (err) {
      const errorText = err instanceof Error ? err.message : "Tool execution failed";
      await logToolExecution({ roomName, toolName, startedAt, ok: false, args, errorText });
      return JSON.stringify({ ok: false, error: errorText });
    }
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
      execute: (args) =>
        runLogged("save_lead", args, async () => {
          if (args.bhk) state.bhk = args.bhk;
          if (args.budget) state.budget = args.budget;
          if (args.purpose) state.purpose = args.purpose;
          if (args.visitSlot) state.visitSlot = args.visitSlot;
          state.status = args.status;
          await persistEnquiryState();
          return { saved: true, status: state.status, score: state.score, heat: state.heat };
        }),
    }),

    search_knowledge_base: llm.tool({
      description:
        "Search this project's verified brochure, RERA, payment-plan, and FAQ knowledge base (strictly isolated to the current project).",
      parameters: z.object({
        query: z.string().min(2).max(200).describe("Buyer question keywords, e.g. possession date, clubhouse, payment plan"),
      }),
      execute: (args) =>
        runLogged("search_knowledge_base", args, () =>
          searchProjectKnowledge({
            projectId: project.id,
            knowledgeVersion: project.knowledgeVersion,
            query: args.query,
            keys,
            limit: 3,
          })
        ),
    }),

    search_properties: llm.tool({
      description:
        "Search active projects in this workspace by max budget in Lakhs or location/BHK for cross-selling when the caller's budget doesn't match the current ad.",
      parameters: z.object({
        maxBudgetLakhs: z.number().positive().optional(),
        locationKeyword: z.string().optional(),
        bhkKeyword: z.string().optional(),
      }),
      execute: (args) =>
        runLogged("search_properties", args, () => searchPropertiesService(scope, args)),
    }),

    estimate_emi: llm.tool({
      description:
        "Calculate an indicative Indian home-loan monthly EMI deterministically. Never compute EMI in your head.",
      parameters: z.object({
        propertyPriceLakhs: z.number().positive(),
        downPaymentPercent: z.number().min(0).max(90).optional(),
        tenureYears: z.number().min(1).max(35).optional(),
      }),
      execute: (args) =>
        runLogged("estimate_emi", args, async () => estimateEmiService(args)),
    }),

    check_site_visit_slots: llm.tool({
      description: "Check real available site visit slots for the current project.",
      parameters: z.object({}),
      execute: (args) =>
        runLogged("check_site_visit_slots", args, () => checkSiteVisitSlotsService(scope)),
    }),

    book_site_visit: llm.tool({
      description:
        "Book a site visit slot transactionally with double-booking prevention and send confirmation.",
      parameters: z.object({
        slotId: z.string().optional(),
        preferredLabel: z.string().optional(),
      }),
      execute: (args) =>
        runLogged("book_site_visit", args, async () => {
          const result = await bookSiteVisitService(scope, args);
          if (result.booked) {
            state.visitSlot = result.label;
            state.status = "VISIT_BOOKED";
            await persistEnquiryState();
          }
          return result;
        }),
    }),

    send_property_kit: llm.tool({
      description:
        "Send the tracked Digital Property Kit URL (/p/[slug]?t=...) via DLT SMS (MSG91/Fast2SMS) -> Resend Email -> Manual Queue.",
      parameters: z.object({
        confirm: z.boolean().describe("Set true to send the property kit immediately."),
      }),
      execute: (args) =>
        runLogged("send_property_kit", args, async () => {
          if (!args.confirm) return { sent: false };
          const result = await sendPropertyKitService(scope, state.brochureSent);
          state.brochureSent = true;
          await persistEnquiryState();
          await publishUpdate({
            type: "brochure_triggered",
            sent: result.sent,
            skipped: !result.sent,
            channel: result.channel,
            kitUrl: result.kitUrl,
          });
          return result;
        }),
    }),

    request_human_callback: llm.tool({
      description:
        "Escalate negotiation, discount, legal, or payment-plan questions to the assigned sales rep via Telegram + Email.",
      parameters: z.object({
        reason: z.string().min(3).max(240),
      }),
      execute: (args) =>
        runLogged("request_human_callback", args, async () => {
          state.humanCallbackRequested = true;
          return requestHumanCallbackService(scope, args.reason);
        }),
    }),

    end_call: llm.tool({
      description:
        "End the call politely immediately when caller says not interested, wrong number, or completes booking.",
      parameters: z.object({
        reason: z.enum(["NOT_INTERESTED", "COMPLETED", "CALLBACK_REQUESTED"]),
      }),
      execute: (args) =>
        runLogged("end_call", args, async () => {
          if (args.reason === "NOT_INTERESTED") {
            state.status = "NOT_INTERESTED";
            await persistEnquiryState();
          }
          await publishUpdate({
            type: "call_ending",
            reason: args.reason,
            status: state.status,
            score: state.score,
            heat: state.heat,
          });
          setTimeout(() => hangupFn(args.reason), 2500);
          return { ending: true, reason: args.reason };
        }),
    }),
  };
}

/** Legacy single-company tools routed via notification router (zero WhatsApp API calls) */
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
        bhk: z.string().optional(),
        budget: z.string().optional(),
        purpose: z.enum(["self_use", "investment", "unknown"]).optional(),
        visitSlot: z.string().optional(),
        status: z.enum(["QUALIFIED", "VISIT_BOOKED", "NOT_INTERESTED"]),
      }),
      execute: async (args) => {
        if (args.bhk) state.bhk = args.bhk;
        if (args.budget) state.budget = args.budget;
        if (args.purpose) state.purpose = args.purpose;
        if (args.visitSlot) state.visitSlot = args.visitSlot;
        state.status = args.status;
        await persistLeadState();
        return JSON.stringify({ saved: true, status: state.status, score: state.score, heat: state.heat });
      },
    }),

    send_property_kit: llm.tool({
      description: "Send the Digital Property Kit URL via SMS/Email router.",
      parameters: z.object({ confirm: z.boolean() }),
      execute: async ({ confirm }) => {
        if (!confirm) return JSON.stringify({ sent: false });
        const kitUrl = buildPropertyKitUrl({
          slug: "emerald-enclave-phase-2",
          enquiryId: state.leadId || "demo",
          projectId: "default",
        });
        const result = await deliverPropertyKit({
          toPhone: meta.leadPhone,
          leadName: meta.leadName,
          projectName: meta.projectName,
          kitUrl,
        });
        state.brochureSent = true;
        await persistLeadState();
        await publishUpdate({
          type: "brochure_triggered",
          sent: result.delivered,
          skipped: !result.delivered,
          channel: result.channel,
          kitUrl,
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
        setTimeout(() => hangupFn(reason), 2500);
        return JSON.stringify({ ending: true, reason });
      },
    }),
  };
}
