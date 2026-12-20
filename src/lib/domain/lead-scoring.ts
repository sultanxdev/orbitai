export type LeadHeat = "HOT" | "WARM" | "COLD";

export interface LeadScoreInput {
  status: string;
  bhk?: string | null;
  budget?: string | null;
  purpose?: string | null;
  visitSlot?: string | null;
  brochureSent?: boolean;
}

export interface ScoredLeadResult {
  score: number;
  heat: LeadHeat;
  reasons: string[];
}

export function scoreLead(input: LeadScoreInput): ScoredLeadResult {
  if (input.status === "NOT_INTERESTED") {
    return { score: 5, heat: "COLD", reasons: ["Caller opted out"] };
  }

  let score = 0;
  const reasons: string[] = [];

  if (input.status === "VISIT_BOOKED") {
    score += 55;
    reasons.push("Site visit booked");
  } else if (input.status === "QUALIFIED") {
    score += 30;
    reasons.push("Buyer qualified");
  } else {
    score += 10;
  }

  if (input.visitSlot?.trim()) {
    score += 15;
    reasons.push(`Visit slot: ${input.visitSlot.trim()}`);
  }
  if (input.budget?.trim()) {
    score += 12;
    reasons.push(`Budget shared: ${input.budget.trim()}`);
  }
  if (input.bhk?.trim()) {
    score += 8;
    reasons.push(`Configuration: ${input.bhk.trim()}`);
  }
  if (input.purpose === "self_use") {
    score += 8;
    reasons.push("Self-use intent");
  } else if (input.purpose === "investment") {
    score += 5;
    reasons.push("Investment intent");
  }
  if (input.brochureSent) {
    score += 2;
    reasons.push("Brochure delivered");
  }

  const clamped = Math.max(0, Math.min(100, score));
  const heat: LeadHeat = clamped >= 75 ? "HOT" : clamped >= 40 ? "WARM" : "COLD";

  return { score: clamped, heat, reasons };
}

export function pickBestLead<
  T extends { status: string; score: number; createdAt: Date | string }
>(leads: readonly T[]): T | null {
  const active = leads.filter((l) => l.status !== "NOT_INTERESTED");
  if (active.length === 0) return null;

  return [...active].sort((a, b) => {
    if (b.score !== a.score) return b.score - a.score;
    return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime();
  })[0];
}
