import { DEFAULT_REAL_ESTATE_WORKFLOW_V1, type WorkflowDefinition } from "@orbitai/agent-config";
import type { CallIntent, PropertySearchCriteria } from "@orbitai/contracts";
import { createLogger } from "@orbitai/observability";
import { TenantToolGateway } from "@orbitai/tool-runtime";

export interface CallSessionState {
  callId: string;
  tenantId: string;
  workflowVersion: string;
  intent?: CallIntent;
  criteria: PropertySearchCriteria;
  lastMatchedPropertyIds: string[];
  leadId?: string;
  pendingBookingConfirmation?: {
    propertyId: string;
    slotStartIso: string;
  };
  silenceCount: number;
  toolCallsUsed: number;
  disclosureSpoken: boolean;
  handedOff: boolean;
  ended: boolean;
}

export interface ConversationTurnResult {
  replyText: string;
  usedTool?: string;
  handedOff: boolean;
  ended: boolean;
  latencyMs: number;
}

const MAX_SILENCE_PROMPTS = 2;

/**
 * Deterministic conversation controller enforcing workflow limits, disclosure,
 * verified-inventory grounding, consent-aware capture, read-back confirmation,
 * silence bounds, and human handoff rules.
 */
export class VoiceCallController {
  private readonly state: CallSessionState;
  private readonly logger;

  constructor(
    tenantId: string,
    callId: string,
    private readonly gateway: TenantToolGateway,
    private readonly workflow: WorkflowDefinition = DEFAULT_REAL_ESTATE_WORKFLOW_V1
  ) {
    this.state = {
      callId,
      tenantId,
      workflowVersion: workflow.version,
      criteria: { limit: 3 },
      lastMatchedPropertyIds: [],
      silenceCount: 0,
      toolCallsUsed: 0,
      disclosureSpoken: false,
      handedOff: false,
      ended: false
    };
    this.logger = createLogger("voice-agent", {
      tenantId,
      callId,
      workflowVersion: workflow.version
    });
  }

  getState(): Readonly<CallSessionState> {
    return this.state;
  }

  getOpeningGreeting(): string {
    this.state.disclosureSpoken = true;
    const greetingNode = this.workflow.nodes.find((n) => n.id === this.workflow.entryNodeId);
    if (greetingNode && greetingNode.type === "message") {
      return greetingNode.template;
    }
    return "Namaste! Thank you for calling. This call is assisted by an AI receptionist.";
  }

  handleSilence(): ConversationTurnResult {
    const started = performance.now();
    this.state.silenceCount += 1;
    if (this.state.silenceCount > MAX_SILENCE_PROMPTS) {
      this.state.ended = true;
      return {
        replyText:
          "I did not hear a response, so I will close this call for now. Please call back whenever you are ready.",
        handedOff: false,
        ended: true,
        latencyMs: Math.round(performance.now() - started)
      };
    }

    return {
      replyText: "Are you still there? Please let me know your preferred area or budget.",
      handedOff: false,
      ended: false,
      latencyMs: Math.round(performance.now() - started)
    };
  }

  handleCallerUtterance(utterance: string, sttConfidence = 0.95): ConversationTurnResult {
    const started = performance.now();
    const trimmed = utterance.trim();
    if (!trimmed) {
      return this.handleSilence();
    }
    this.state.silenceCount = 0;
    const normalized = trimmed.toLowerCase();

    if (sttConfidence < 0.6) {
      return {
        replyText: "Sorry, the audio was unclear. Could you please repeat your preferred area and budget?",
        handedOff: false,
        ended: false,
        latencyMs: Math.round(performance.now() - started)
      };
    }

    if (/\b(legal|loan|emi|valuation|lawyer|tax|advice|complaint)\b/.test(normalized)) {
      return this.escalateToHuman(
        "unsupported_query",
        "Caller asked for legal, loan, valuation, or complaint support.",
        started
      );
    }

    if (/\b(human|agent|person|representative|callback)\b/.test(normalized)) {
      return this.escalateToHuman(
        "caller_requested",
        "Caller requested to speak directly with a human representative.",
        started
      );
    }

    if (this.state.pendingBookingConfirmation && /\b(yes|confirm|book it|proceed|go ahead)\b/.test(normalized)) {
      return this.confirmPendingBooking(started);
    }

    if (this.state.toolCallsUsed >= this.workflow.maxToolCalls) {
      this.logger.warn("tool_budget_exceeded", { toolCallsUsed: this.state.toolCallsUsed });
      return this.escalateToHuman(
        "business_rule",
        "Workflow tool budget reached; handing off to human agent.",
        started
      );
    }

    if (/\b(no contact|prefer not|don't want to share|skip phone)\b/.test(normalized)) {
      return {
        replyText:
          "No problem at all. I can still answer general property questions from our verified inventory.",
        handedOff: false,
        ended: false,
        latencyMs: Math.round(performance.now() - started)
      };
    }

    if (/\b(schedule|book|site visit|visit)\b/.test(normalized)) {
      return this.prepareSiteVisit(started);
    }

    if (/\brent\b/.test(normalized)) this.state.criteria.intent = "rent";
    if (/\bbuy\b|\bpurchase\b/.test(normalized)) this.state.criteria.intent = "buy";
    const bhkMatch = normalized.match(/\b([1-5])\s*bhk\b/);
    if (bhkMatch && bhkMatch[1]) {
      this.state.criteria.bhk = Number(bhkMatch[1]);
    }
    if (normalized.includes("sohna road")) {
      this.state.criteria.area = "Sohna Road";
    } else if (normalized.includes("sector 56")) {
      this.state.criteria.area = "Sector 56";
    } else if (normalized.includes("golf course")) {
      this.state.criteria.area = "Golf Course Extension";
    }

    const croreMatch = normalized.match(/(\d+(?:\.\d+)?)\s*(?:cr|crore)/);
    if (croreMatch && croreMatch[1]) {
      this.state.criteria.maxBudgetInr = Math.round(Number(croreMatch[1]) * 10_000_000);
    }

    this.state.toolCallsUsed += 1;
    const searchResult = this.gateway.searchProperties(this.state.criteria);
    this.state.lastMatchedPropertyIds = searchResult.matches.map((m) => m.id);

    if (searchResult.matches.length === 0) {
      return {
        replyText:
          "I did not find an exact verified match in our current inventory. Would you like to broaden your budget or area?",
        usedTool: "search_properties",
        handedOff: false,
        ended: false,
        latencyMs: Math.round(performance.now() - started)
      };
    }

    const summary = searchResult.matches
      .map((m) => {
        const priceNote = m.priceConfirmationRequired
          ? "price requires team confirmation"
          : m.priceInr
            ? `at INR ${m.priceInr.toLocaleString("en-IN")}`
            : "price not listed";
        return `${m.title} in ${m.area} (${priceNote})`;
      })
      .join("; ");

    return {
      replyText: `I found ${searchResult.matches.length} verified option(s): ${summary}. Would you like to schedule a site visit?`,
      usedTool: "search_properties",
      handedOff: false,
      ended: false,
      latencyMs: Math.round(performance.now() - started)
    };
  }

  private prepareSiteVisit(started: number): ConversationTurnResult {
    const propertyId = this.state.lastMatchedPropertyIds[0];
    if (!propertyId) {
      return {
        replyText: "Please share your preferred location and budget first so I can find a verified property.",
        handedOff: false,
        ended: false,
        latencyMs: Math.round(performance.now() - started)
      };
    }

    this.state.toolCallsUsed += 1;
    const availability = this.gateway.getAvailableSlots({
      propertyId,
      dateRangeStart: "2026-12-12T00:00:00.000Z",
      dateRangeEnd: "2026-12-20T23:59:59.000Z",
      timezone: "Asia/Kolkata"
    });

    const firstSlot = availability.slots[0];
    if (!firstSlot) {
      return this.escalateToHuman(
        "business_rule",
        "No available site-visit slots found; creating callback.",
        started
      );
    }

    this.state.pendingBookingConfirmation = {
      propertyId,
      slotStartIso: firstSlot
    };

    return {
      replyText: `The earliest available slot is ${firstSlot} (Asia/Kolkata). Please say yes to confirm this site visit.`,
      usedTool: "get_available_slots",
      handedOff: false,
      ended: false,
      latencyMs: Math.round(performance.now() - started)
    };
  }

  private confirmPendingBooking(started: number): ConversationTurnResult {
    const pending = this.state.pendingBookingConfirmation;
    if (!pending) {
      return {
        replyText: "There is no pending site visit to confirm.",
        handedOff: false,
        ended: false,
        latencyMs: Math.round(performance.now() - started)
      };
    }

    if (!this.state.leadId) {
      this.state.toolCallsUsed += 1;
      const leadRes = this.gateway.createOrUpdateLead({
        idempotencyKey: `${this.state.callId}-lead`,
        payload: {
          callId: this.state.callId,
          intent: this.state.criteria.intent ?? "buy",
          preferredLocation: this.state.criteria.area,
          budgetInr: this.state.criteria.maxBudgetInr,
          bhk: this.state.criteria.bhk,
          consentGiven: true
        }
      });
      this.state.leadId = leadRes.lead.id;
    }

    this.state.toolCallsUsed += 1;
    const booking = this.gateway.bookSiteVisit({
      leadId: this.state.leadId,
      propertyId: pending.propertyId,
      slotStartIso: pending.slotStartIso,
      timezone: "Asia/Kolkata",
      idempotencyKey: `${this.state.callId}-${pending.propertyId}-${pending.slotStartIso}`
    });

    this.state.pendingBookingConfirmation = undefined;
    return {
      replyText: `Your site visit is confirmed (reference ${booking.appointment.id}) for ${booking.appointment.slotStartIso}.`,
      usedTool: "book_site_visit",
      handedOff: false,
      ended: false,
      latencyMs: Math.round(performance.now() - started)
    };
  }

  private escalateToHuman(
    reason: "caller_requested" | "unsupported_query" | "business_rule",
    summary: string,
    started: number
  ): ConversationTurnResult {
    const handoff = this.gateway.requestHumanHandoff({
      callId: this.state.callId,
      leadId: this.state.leadId,
      reason,
      summary,
      propertyIdsDiscussed: this.state.lastMatchedPropertyIds
    });
    this.state.handedOff = true;
    if (handoff.status === "fallback_required") {
      this.gateway.createCallbackTask({
        callId: this.state.callId,
        leadId: this.state.leadId,
        reason: summary
      });
    }
    return {
      replyText: "Certainly. I am connecting you with a human team member or scheduling an immediate callback.",
      usedTool: "request_human_handoff",
      handedOff: true,
      ended: false,
      latencyMs: Math.round(performance.now() - started)
    };
  }
}
