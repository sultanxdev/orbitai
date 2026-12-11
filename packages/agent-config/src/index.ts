import { z } from "zod";

export const ALLOWED_WORKFLOW_TOOLS = [
  "search_properties",
  "get_property",
  "create_or_update_lead",
  "get_available_slots",
  "book_site_visit",
  "request_human_handoff",
  "create_callback_task"
] as const;

export const WorkflowNodeSchema = z.discriminatedUnion("type", [
  z.object({
    id: z.string().min(1),
    type: z.literal("message"),
    template: z.string().min(1).max(600),
    next: z.string().min(1)
  }),
  z.object({
    id: z.string().min(1),
    type: z.literal("collect"),
    fields: z.array(z.string().min(1)).min(1),
    next: z.string().min(1)
  }),
  z.object({
    id: z.string().min(1),
    type: z.literal("condition"),
    field: z.string().min(1),
    equals: z.string().min(1),
    onTrue: z.string().min(1),
    onFalse: z.string().min(1)
  }),
  z.object({
    id: z.string().min(1),
    type: z.literal("tool"),
    toolName: z.enum(ALLOWED_WORKFLOW_TOOLS),
    next: z.string().min(1),
    onError: z.string().min(1)
  }),
  z.object({
    id: z.string().min(1),
    type: z.literal("handoff"),
    reason: z.string().min(1),
    fallbackNode: z.string().min(1)
  }),
  z.object({
    id: z.string().min(1),
    type: z.literal("end"),
    closingTemplate: z.string().min(1).max(400)
  })
]);

export type WorkflowNode = z.infer<typeof WorkflowNodeSchema>;

export const WorkflowDefinitionSchema = z.object({
  version: z.string().regex(/^\d+\.\d+\.\d+$/),
  entryNodeId: z.string().min(1),
  maxSteps: z.number().int().min(1).max(30).default(16),
  maxToolCalls: z.number().int().min(1).max(15).default(8),
  nodes: z.array(WorkflowNodeSchema).min(2)
});

export type WorkflowDefinition = z.infer<typeof WorkflowDefinitionSchema>;

const UNSAFE_EXPRESSION_PATTERN = /(eval\(|new Function|process\.|require\(|import\(|child_process)/i;

export interface WorkflowValidationResult {
  valid: boolean;
  errors: string[];
}

/**
 * Validates structural integrity, edge targets, and blocks unsafe script-like tokens.
 */
export function validateWorkflowDefinition(input: unknown): WorkflowValidationResult {
  const parsed = WorkflowDefinitionSchema.safeParse(input);
  if (!parsed.success) {
    return {
      valid: false,
      errors: parsed.error.issues.map((issue) => `${issue.path.join(".")}: ${issue.message}`)
    };
  }

  const def = parsed.data;
  const errors: string[] = [];
  const nodeIds = new Set<string>();

  for (const node of def.nodes) {
    if (nodeIds.has(node.id)) {
      errors.push(`Duplicate node id: ${node.id}`);
    }
    nodeIds.add(node.id);
    if (UNSAFE_EXPRESSION_PATTERN.test(JSON.stringify(node))) {
      errors.push(`Disallowed code-like pattern detected in node: ${node.id}`);
    }
  }

  if (!nodeIds.has(def.entryNodeId)) {
    errors.push(`Missing entryNodeId: ${def.entryNodeId}`);
  }

  for (const node of def.nodes) {
    const targets: string[] = [];
    if (node.type === "message" || node.type === "collect") targets.push(node.next);
    if (node.type === "condition") targets.push(node.onTrue, node.onFalse);
    if (node.type === "tool") targets.push(node.next, node.onError);
    if (node.type === "handoff") targets.push(node.fallbackNode);

    for (const target of targets) {
      if (!nodeIds.has(target)) {
        errors.push(`Node '${node.id}' references missing target node '${target}'`);
      }
    }
  }

  return { valid: errors.length === 0, errors };
}

export const DEFAULT_REAL_ESTATE_WORKFLOW_V1: WorkflowDefinition = {
  version: "1.0.0",
  entryNodeId: "greeting",
  maxSteps: 16,
  maxToolCalls: 8,
  nodes: [
    {
      id: "greeting",
      type: "message",
      template:
        "Namaste! Thank you for calling. This call may be assisted by an AI receptionist and recorded for quality.",
      next: "collect_intent"
    },
    {
      id: "collect_intent",
      type: "collect",
      fields: ["intent", "preferredLocation", "budgetInr", "bhk"],
      next: "check_human_request"
    },
    {
      id: "check_human_request",
      type: "condition",
      field: "intent",
      equals: "human_request",
      onTrue: "handoff_human",
      onFalse: "search_inventory"
    },
    {
      id: "search_inventory",
      type: "tool",
      toolName: "search_properties",
      next: "capture_lead",
      onError: "handoff_human"
    },
    {
      id: "capture_lead",
      type: "tool",
      toolName: "create_or_update_lead",
      next: "book_visit",
      onError: "handoff_human"
    },
    {
      id: "book_visit",
      type: "tool",
      toolName: "book_site_visit",
      next: "closing",
      onError: "callback_fallback"
    },
    {
      id: "handoff_human",
      type: "handoff",
      reason: "caller_requested_or_escalation",
      fallbackNode: "callback_fallback"
    },
    {
      id: "callback_fallback",
      type: "tool",
      toolName: "create_callback_task",
      next: "closing",
      onError: "closing"
    },
    {
      id: "closing",
      type: "end",
      closingTemplate: "Thank you for calling. Your next step has been recorded."
    }
  ]
};
