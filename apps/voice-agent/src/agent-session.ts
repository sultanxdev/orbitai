import { DEFAULT_REAL_ESTATE_WORKFLOW_V1, type WorkflowDefinition } from "@real-estate-voice-ai/agent-config";
import type { CallIntent, PropertySearchCriteria } from "@real-estate-voice-ai/contracts";
import { createLogger } from "@real-estate-voice-ai/observability";
import { TenantToolGateway } from "@real-estate-voice-ai/tool-runtime";

export interface CallSessionState {
  callId: string;
  tenantId: string;
  workflowVersion: string;
  intent?: CallIntent;
  criteria: PropertySearchCriteria;
  toolCallsUsed: number;
  disclosureSpoken: boolean;
  handedOff: boolean;
}

export interface ConversationTurnResult {
  replyText: string;
  usedTool?: string;
  handedOff: boolean;
}

/**
 * Deterministic conversation controller enforcing workflow limits, disclosure,
 * verified-inventory grounding, and human handoff rules.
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
      toolCallsUsed: 0,
      disclosureSpoken: false,
      handedOff: false
    };
    this.logger = createLogger("voice-agent", {
      tenantId,
      callId,
      workflowVersion: workflow.version
    });
  }

  getOpeningGreeting(): string {
    this.state.disclosureSpoken = true;
    const greetingNode = this.workflow.nodes.find((n) => n.id === this.workflow.entryNodeId);
    if (greetingNode && greetingNode.type === "message") {
      return greetingNode.template;
    }
    return "Namaste! Thank you for calling. This call is assisted by an AI receptionist.";
  }

  handleCallerUtterance(utterance: string, sttConfidence = 0.95): ConversationTurnResult {
    const normalized = utterance.toLowerCase();

    if (sttConfidence < 0.6) {
      return {
        replyText: "Sorry, the audio was unclear. Could you please repeat your preferred area and budget?",
        handedOff: false
      };
    }

    if (/\b(human|agent|person|representative|callback)\b/.test(normalized)) {
      const handoff = this.gateway.requestHumanHandoff({
        callId: this.state.callId,
        reason: "caller_requested",
        summary: "Caller requested to speak directly with a human representative."
      });
      this.state.handedOff = true;
      if (handoff.status === "fallback_required") {
        this.gateway.createCallbackTask({
          callId: this.state.callId,
          reason: "Caller requested human; transfer route unavailable, created callback task."
        });
      }
      return {
        replyText: "Certainly. I am connecting you with a human team member or scheduling an immediate callback.",
        usedTool: "request_human_handoff",
        handedOff: true
      };
    }

    if (this.state.toolCallsUsed >= this.workflow.maxToolCalls) {
      this.logger.warn("tool_budget_exceeded", { toolCallsUsed: this.state.toolCallsUsed });
      return {
        replyText: "Let me connect you with our sales team so they can assist you further.",
        handedOff: true
      };
    }

    if (/\brent\b/.test(normalized)) this.state.criteria.intent = "rent";
    if (/\bbuy\b|\bpurchase\b/.test(normalized)) this.state.criteria.intent = "buy";
    const bhkMatch = normalized.match(/\b([1-5])\s*bhk\b/);
    if (bhkMatch && bhkMatch[1]) {
      this.state.criteria.bhk = Number(bhkMatch[1]);
    }
    if (normalized.includes("sohna road")) {
      this.state.criteria.area = "Sohna Road";
    }

    this.state.toolCallsUsed += 1;
    const searchResult = this.gateway.searchProperties(this.state.criteria);

    if (searchResult.matches.length === 0) {
      return {
        replyText:
          "I did not find an exact verified match in our current inventory. Would you like to broaden your budget or area?",
        usedTool: "search_properties",
        handedOff: false
      };
    }

    const summary = searchResult.matches
      .map((m) => `${m.title} in ${m.area}${m.priceInr ? ` at INR ${m.priceInr.toLocaleString("en-IN")}` : ""}`)
      .join("; ");

    return {
      replyText: `I found ${searchResult.matches.length} verified option(s): ${summary}. Would you like to schedule a site visit?`,
      usedTool: "search_properties",
      handedOff: false
    };
  }
}
