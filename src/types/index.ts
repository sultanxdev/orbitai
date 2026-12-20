export type LeadHeat = "HOT" | "WARM" | "COLD";
export type LeadStatus = "NEW" | "QUALIFIED" | "VISIT_BOOKED" | "NOT_INTERESTED";
export type CallDirection = "WEB_DEMO" | "OUTBOUND_SIP" | "INBOUND_SIP";

export interface TranscriptEntry {
  role: string;
  text: string;
  timestamp?: string;
}

export interface CallSummary {
  id: string;
  roomName?: string;
  direction?: CallDirection | string;
  durationSec: number;
  billedMinutes?: number;
  summary: string | null;
  transcript?: TranscriptEntry[] | null;
  createdAt?: string;
}

export interface LeadRecord {
  id: string;
  name: string;
  phone: string;
  source: string;
  bhk: string | null;
  budget: string | null;
  purpose: string | null;
  visitSlot: string | null;
  status: LeadStatus | string;
  score: number;
  heat: LeadHeat | string;
  brochureSent: boolean;
  calls: CallSummary[];
}

export interface DashboardAnalytics {
  totalLeads: number;
  totalCalls: number;
  aiCalls: number;
  demoCalls: number;
  hotLeads: number;
  visitsBooked: number;
  avgDurationSec: number;
  totalMinutes: number;
  totalUsageInr: number;
}
