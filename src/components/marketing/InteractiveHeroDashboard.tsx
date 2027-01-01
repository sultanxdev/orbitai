"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import {
  ArrowRight,
  ArrowUpDown,
  Bell,
  Building2,
  CalendarCheck,
  Check,
  Clock,
  Flame,
  LayoutDashboard,
  Phone,
  PhoneCall,
  RefreshCw,
  Search,
  Settings,
  SlidersHorizontal,
  Users,
  X,
} from "lucide-react";
import { OrbitMark } from "@/components/brand/OrbitLogo";

type NavTab = "overview" | "enquiries" | "projects" | "visits" | "settings";
type HeatFilter = "ALL" | "HOT" | "WARM" | "COLD";
type RangeKey = "7d" | "14d" | "30d";

interface SeedLead {
  id: string;
  name: string;
  phone: string;
  project: string;
  bhk: string;
  budget: string;
  source: "Meta Ads" | "Google Ads" | "Website" | "Referral";
  status: "Visit Booked" | "Qualified" | "Brochure Sent" | "Follow-up";
  heat: "HOT" | "WARM" | "COLD";
  score: number;
  visitSlot: string | null;
  timeAgo: string;
  summary: string;
  transcript: Array<{ role: "Agent" | "Buyer"; text: string }>;
}

interface SeedProject {
  id: string;
  name: string;
  city: string;
  priceRange: string;
  bhk: string;
  rera: string;
  adForms: number;
  enquiries: number;
  autoDial: boolean;
}

const SEED_LEADS: SeedLead[] = [
  {
    id: "l1",
    name: "Priya Verma",
    phone: "+91 98112 45018",
    project: "Skyline Residency",
    bhk: "3 BHK",
    budget: "₹1.35 Cr",
    source: "Meta Ads",
    status: "Visit Booked",
    heat: "HOT",
    score: 94,
    visitSlot: "Sat, 4:00 PM",
    timeAgo: "8m ago",
    summary:
      "Ready-to-move 3 BHK buyer for family self-use. Confirmed ₹1.35 Cr budget and booked a site visit for Saturday at 4:00 PM.",
    transcript: [
      {
        role: "Agent",
        text: "Namaste Priya ji, aapne Skyline Residency ke ad par enquiry ki thi. Kya aap 2 ya 3 BHK dekh rahi hain?",
      },
      {
        role: "Buyer",
        text: "Haan, hum family ke liye 3 BHK dekh rahe hain. Budget around 1.3 to 1.4 Cr hai.",
      },
      {
        role: "Agent",
        text: "Bahut badhiya! Saturday 4 baje site visit rakh dein aur brochure SMS par bhej doon?",
      },
      { role: "Buyer", text: "Yes, Saturday 4 PM perfect rahega." },
    ],
  },
  {
    id: "l2",
    name: "Siddharth Kapoor",
    phone: "+91 98201 77432",
    project: "Green Valley Plots",
    bhk: "240 sq yd Plot",
    budget: "₹78 Lakh",
    source: "Google Ads",
    status: "Visit Booked",
    heat: "HOT",
    score: 91,
    visitSlot: "Sun, 11:00 AM",
    timeAgo: "24m ago",
    summary:
      "Investor looking for gated residential plots near expressway. Wants RERA copy and scheduled Sunday morning site visit.",
    transcript: [
      {
        role: "Agent",
        text: "Namaste Siddharth ji, Green Valley Plots ke liye call kar rahi hoon. Investment ke liye dekh rahe hain?",
      },
      {
        role: "Buyer",
        text: "Haan, 200-250 sq yd plot chahiye, RERA approved hona chahiye.",
      },
      {
        role: "Agent",
        text: "Ji bilkul RERA approved hai. Property Kit bhej di hai aur Sunday 11 AM visit confirm hai.",
      },
    ],
  },
  {
    id: "l3",
    name: "Ananya Nair",
    phone: "+91 99004 11892",
    project: "Skyline Residency",
    bhk: "2 BHK",
    budget: "₹92 Lakh",
    source: "Meta Ads",
    status: "Brochure Sent",
    heat: "WARM",
    score: 76,
    visitSlot: null,
    timeAgo: "1h ago",
    summary:
      "Comparing 2 BHK options on Sohna Road. Opened Digital Property Kit and asked for a callback after discussing with spouse.",
    transcript: [
      {
        role: "Agent",
        text: "Hi Ananya, Skyline Residency se baat kar rahi hoon. Aapka budget range kya rahega?",
      },
      {
        role: "Buyer",
        text: "Around 90–95 lakhs for a 2 BHK. Can you share the floor plan first?",
      },
      {
        role: "Agent",
        text: "Sure! I just sent the brochure, floor plan, and map pin to your phone.",
      },
    ],
  },
  {
    id: "l4",
    name: "Vikramaditya Joshi",
    phone: "+91 97650 32145",
    project: "Verma Heights",
    bhk: "3 BHK",
    budget: "₹1.10 Cr",
    source: "Website",
    status: "Qualified",
    heat: "WARM",
    score: 72,
    visitSlot: null,
    timeAgo: "2h ago",
    summary:
      "Interested in possession timeline and home-loan EMI around ₹72k/month. Sales rep follow-up queued for evening.",
    transcript: [
      {
        role: "Agent",
        text: "Namaste Vikramaditya ji, Verma Heights mein possession Q4 tak ready hai.",
      },
      {
        role: "Buyer",
        text: "Approx EMI kitna aayega 20% down payment ke saath?",
      },
      {
        role: "Agent",
        text: "Roughly ₹70k–₹74k per month. Maine EMI calculator link bhi bhej diya hai.",
      },
    ],
  },
  {
    id: "l5",
    name: "Neha Kulkarni",
    phone: "+91 98450 66210",
    project: "Green Valley Plots",
    bhk: "180 sq yd Plot",
    budget: "₹55 Lakh",
    source: "Referral",
    status: "Brochure Sent",
    heat: "WARM",
    score: 64,
    visitSlot: null,
    timeAgo: "3h ago",
    summary:
      "Cross-suggested Green Valley 180 sq yd option matching ₹55 Lakh budget instead of ₹1.3 Cr 3 BHK enquiry.",
    transcript: [
      {
        role: "Agent",
        text: "Neha ji, ₹55 Lakh budget ke liye hamare paas Green Valley mein best gated plot option hai.",
      },
      { role: "Buyer", text: "Accha, uska location pin aur brochure bhej dijiye." },
    ],
  },
  {
    id: "l6",
    name: "Karan Malhotra",
    phone: "+91 98188 00912",
    project: "Verma Heights",
    bhk: "2 BHK",
    budget: "₹65 Lakh",
    source: "Meta Ads",
    status: "Follow-up",
    heat: "COLD",
    score: 38,
    visitSlot: null,
    timeAgo: "5h ago",
    summary:
      "Just exploring prices for next year. Polite follow-up scheduled after 30 days—no repeated dialing.",
    transcript: [
      {
        role: "Agent",
        text: "Namaste Karan ji, kya aap abhi buy karne ka plan kar rahe hain?",
      },
      { role: "Buyer", text: "Abhi sirf rates dekh raha hoon, next year plan hai." },
    ],
  },
];

const INITIAL_PROJECTS: SeedProject[] = [
  {
    id: "p1",
    name: "Skyline Residency",
    city: "Gurugram",
    priceRange: "₹92L – ₹1.45 Cr",
    bhk: "2 & 3 BHK",
    rera: "RC/REP/HARERA/GGM/612",
    adForms: 3,
    enquiries: 58,
    autoDial: true,
  },
  {
    id: "p2",
    name: "Green Valley Plots",
    city: "Noida Expressway",
    priceRange: "₹52L – ₹95L",
    bhk: "150–240 sq yd",
    rera: "UPRERAPRJ481022",
    adForms: 2,
    enquiries: 41,
    autoDial: true,
  },
  {
    id: "p3",
    name: "Verma Heights",
    city: "Pune",
    priceRange: "₹74L – ₹1.20 Cr",
    bhk: "2 & 3 BHK",
    rera: "P52100049123",
    adForms: 2,
    enquiries: 29,
    autoDial: true,
  },
];

const TREND_DATA: Record<
  RangeKey,
  Record<string, Array<{ label: string; value: number; hotPct: number; delta: string }>>
> = {
  "7d": {
    "All Projects": [
      { label: "Mon", value: 14, hotPct: 24, delta: "+4%" },
      { label: "Tue", value: 19, hotPct: 28, delta: "+9%" },
      { label: "Wed", value: 17, hotPct: 26, delta: "+6%" },
      { label: "Thu", value: 24, hotPct: 33, delta: "+14%" },
      { label: "Fri", value: 29, hotPct: 36, delta: "+18%" },
      { label: "Sat", value: 38, hotPct: 42, delta: "+24%" },
      { label: "Sun", value: 32, hotPct: 39, delta: "+19%" },
    ],
    "Skyline Residency": [
      { label: "Mon", value: 7, hotPct: 28, delta: "+5%" },
      { label: "Tue", value: 9, hotPct: 31, delta: "+8%" },
      { label: "Wed", value: 8, hotPct: 29, delta: "+6%" },
      { label: "Thu", value: 11, hotPct: 35, delta: "+11%" },
      { label: "Fri", value: 13, hotPct: 38, delta: "+15%" },
      { label: "Sat", value: 18, hotPct: 44, delta: "+22%" },
      { label: "Sun", value: 15, hotPct: 41, delta: "+17%" },
    ],
    "Green Valley Plots": [
      { label: "Mon", value: 4, hotPct: 22, delta: "+2%" },
      { label: "Tue", value: 6, hotPct: 26, delta: "+7%" },
      { label: "Wed", value: 5, hotPct: 24, delta: "+4%" },
      { label: "Thu", value: 8, hotPct: 32, delta: "+12%" },
      { label: "Fri", value: 9, hotPct: 34, delta: "+14%" },
      { label: "Sat", value: 12, hotPct: 40, delta: "+19%" },
      { label: "Sun", value: 10, hotPct: 36, delta: "+13%" },
    ],
    "Verma Heights": [
      { label: "Mon", value: 3, hotPct: 20, delta: "+1%" },
      { label: "Tue", value: 4, hotPct: 23, delta: "+5%" },
      { label: "Wed", value: 4, hotPct: 25, delta: "+6%" },
      { label: "Thu", value: 5, hotPct: 29, delta: "+9%" },
      { label: "Fri", value: 7, hotPct: 33, delta: "+12%" },
      { label: "Sat", value: 8, hotPct: 37, delta: "+16%" },
      { label: "Sun", value: 7, hotPct: 34, delta: "+11%" },
    ],
  },
  "14d": {
    "All Projects": [
      { label: "D1", value: 11, hotPct: 20, delta: "+3%" },
      { label: "D3", value: 15, hotPct: 25, delta: "+7%" },
      { label: "D6", value: 21, hotPct: 31, delta: "+12%" },
      { label: "D9", value: 25, hotPct: 34, delta: "+15%" },
      { label: "D11", value: 31, hotPct: 38, delta: "+19%" },
      { label: "D13", value: 36, hotPct: 41, delta: "+22%" },
      { label: "Today", value: 40, hotPct: 44, delta: "+26%" },
    ],
    "Skyline Residency": [
      { label: "D1", value: 5, hotPct: 22, delta: "+2%" },
      { label: "D3", value: 7, hotPct: 26, delta: "+6%" },
      { label: "D6", value: 10, hotPct: 33, delta: "+11%" },
      { label: "D9", value: 12, hotPct: 36, delta: "+14%" },
      { label: "D11", value: 14, hotPct: 40, delta: "+18%" },
      { label: "D13", value: 17, hotPct: 43, delta: "+21%" },
      { label: "Today", value: 19, hotPct: 46, delta: "+25%" },
    ],
    "Green Valley Plots": [
      { label: "D1", value: 4, hotPct: 19, delta: "+2%" },
      { label: "D3", value: 5, hotPct: 23, delta: "+5%" },
      { label: "D6", value: 7, hotPct: 28, delta: "+9%" },
      { label: "D9", value: 8, hotPct: 30, delta: "+11%" },
      { label: "D11", value: 10, hotPct: 35, delta: "+14%" },
      { label: "D13", value: 11, hotPct: 38, delta: "+17%" },
      { label: "Today", value: 13, hotPct: 40, delta: "+20%" },
    ],
    "Verma Heights": [
      { label: "D1", value: 2, hotPct: 18, delta: "+1%" },
      { label: "D3", value: 3, hotPct: 22, delta: "+4%" },
      { label: "D6", value: 4, hotPct: 26, delta: "+7%" },
      { label: "D9", value: 5, hotPct: 29, delta: "+10%" },
      { label: "D11", value: 7, hotPct: 32, delta: "+12%" },
      { label: "D13", value: 8, hotPct: 35, delta: "+15%" },
      { label: "Today", value: 8, hotPct: 37, delta: "+17%" },
    ],
  },
  "30d": {
    "All Projects": [
      { label: "W1", value: 18, hotPct: 21, delta: "+4%" },
      { label: "W2", value: 26, hotPct: 27, delta: "+9%" },
      { label: "W3", value: 29, hotPct: 31, delta: "+12%" },
      { label: "W4", value: 38, hotPct: 36, delta: "+17%" },
      { label: "W5", value: 42, hotPct: 40, delta: "+21%" },
      { label: "W6", value: 49, hotPct: 43, delta: "+24%" },
      { label: "Now", value: 54, hotPct: 46, delta: "+28%" },
    ],
    "Skyline Residency": [
      { label: "W1", value: 8, hotPct: 23, delta: "+4%" },
      { label: "W2", value: 12, hotPct: 29, delta: "+10%" },
      { label: "W3", value: 14, hotPct: 34, delta: "+13%" },
      { label: "W4", value: 18, hotPct: 38, delta: "+18%" },
      { label: "W5", value: 20, hotPct: 42, delta: "+22%" },
      { label: "W6", value: 23, hotPct: 45, delta: "+25%" },
      { label: "Now", value: 26, hotPct: 48, delta: "+29%" },
    ],
    "Green Valley Plots": [
      { label: "W1", value: 6, hotPct: 20, delta: "+3%" },
      { label: "W2", value: 8, hotPct: 25, delta: "+7%" },
      { label: "W3", value: 9, hotPct: 29, delta: "+11%" },
      { label: "W4", value: 12, hotPct: 34, delta: "+15%" },
      { label: "W5", value: 13, hotPct: 37, delta: "+18%" },
      { label: "W6", value: 16, hotPct: 40, delta: "+21%" },
      { label: "Now", value: 17, hotPct: 43, delta: "+24%" },
    ],
    "Verma Heights": [
      { label: "W1", value: 4, hotPct: 18, delta: "+2%" },
      { label: "W2", value: 6, hotPct: 22, delta: "+5%" },
      { label: "W3", value: 6, hotPct: 26, delta: "+8%" },
      { label: "W4", value: 8, hotPct: 30, delta: "+12%" },
      { label: "W5", value: 9, hotPct: 33, delta: "+15%" },
      { label: "W6", value: 10, hotPct: 36, delta: "+18%" },
      { label: "Now", value: 11, hotPct: 39, delta: "+21%" },
    ],
  },
};

const SOURCE_SPLIT = [
  { label: "Meta Ads", pct: 52, color: "#F45B2A" },
  { label: "Google Ads", pct: 28, color: "#202310" },
  { label: "Website", pct: 14, color: "#73756D" },
  { label: "Referral", pct: 6, color: "#D6D3C7" },
];

export function InteractiveHeroDashboard() {
  const [tab, setTab] = useState<NavTab>("overview");
  const [search, setSearch] = useState("");
  const [heatFilter, setHeatFilter] = useState<HeatFilter>("ALL");
  const [sortBy, setSortBy] = useState<"score" | "latest">("score");
  const [range, setRange] = useState<RangeKey>("7d");
  const [selectedProject, setSelectedProject] = useState<string>("All Projects");
  const [hoverIdx, setHoverIdx] = useState<number>(5);
  const [selectedLeadId, setSelectedLeadId] = useState<string | null>(null);
  const [projects, setProjects] = useState<SeedProject[]>(INITIAL_PROJECTS);
  const [callingActive, setCallingActive] = useState(true);
  const [voiceLang, setVoiceLang] = useState<"Hinglish" | "Hindi" | "English">("Hinglish");
  const [notifOpen, setNotifOpen] = useState(false);
  const [toast, setToast] = useState<string | null>(null);
  const [bookedIds, setBookedIds] = useState<string[]>(["l1", "l2"]);

  const showToast = (msg: string) => {
    setToast(msg);
    window.setTimeout(() => setToast(null), 2400);
  };

  const filteredLeads = useMemo(() => {
    const q = search.trim().toLowerCase();
    const list = SEED_LEADS.filter((lead) => {
      if (heatFilter !== "ALL" && lead.heat !== heatFilter) return false;
      if (selectedProject !== "All Projects" && lead.project !== selectedProject) return false;
      if (!q) return true;
      return (
        lead.name.toLowerCase().includes(q) ||
        lead.project.toLowerCase().includes(q) ||
        lead.bhk.toLowerCase().includes(q) ||
        lead.source.toLowerCase().includes(q)
      );
    });
    if (sortBy === "score") return [...list].sort((a, b) => b.score - a.score);
    return list;
  }, [search, heatFilter, selectedProject, sortBy]);

  const selectedLead = SEED_LEADS.find((l) => l.id === selectedLeadId) ?? null;

  const trendPoints = TREND_DATA[range][selectedProject] ?? TREND_DATA["7d"]["All Projects"];
  const maxTrend = Math.max(10, ...trendPoints.map((p) => p.value));
  const W = 520;
  const H = 165;
  const PAD_L = 28;
  const PAD_R = 14;
  const PAD_T = 16;
  const PAD_B = 10;
  const plotW = W - PAD_L - PAD_R;
  const plotH = H - PAD_T - PAD_B;

  const coords = trendPoints.map((p, i) => ({
    x: PAD_L + (i / Math.max(1, trendPoints.length - 1)) * plotW,
    y: PAD_T + plotH - (p.value / maxTrend) * plotH,
  }));
  const linePath = coords
    .map((pt, i) => `${i === 0 ? "M" : "L"} ${pt.x} ${pt.y}`)
    .join(" ");
  const areaPath = `${linePath} L ${coords[coords.length - 1].x} ${PAD_T + plotH} L ${coords[0].x} ${PAD_T + plotH} Z`;
  const activePointIdx = Math.min(hoverIdx, trendPoints.length - 1);
  const activePt = trendPoints[activePointIdx];
  const activeCoord = coords[activePointIdx];

  // Donut calculations
  const R = 42;
  const C = 2 * Math.PI * R;
  let offset = 0;

  const totalCallsDisplay = range === "7d" ? 128 : range === "14d" ? 246 : 482;

  const navItems: Array<{
    id: NavTab;
    label: string;
    icon: React.ComponentType<{ className?: string }>;
    badge?: string;
  }> = [
    { id: "overview", label: "Overview", icon: LayoutDashboard },
    { id: "enquiries", label: "Enquiries", icon: Users, badge: String(filteredLeads.length) },
    { id: "projects", label: "Projects", icon: Building2, badge: String(projects.length) },
    { id: "visits", label: "Site Visits", icon: CalendarCheck, badge: String(bookedIds.length) },
    { id: "settings", label: "Settings", icon: Settings },
  ];

  return (
    <div className="relative rounded-[24px] border border-white/90 bg-white/80 p-1.5 shadow-[0_-12px_50px_-20px_rgba(244,91,42,0.25),0_28px_64px_-28px_rgba(32,35,16,0.18)] backdrop-blur-md sm:p-2">
      <div className="overflow-hidden rounded-[18px] border border-[#E5E3DB] bg-[#FAF9F5]">
        <div className="grid md:grid-cols-[216px_1fr]">
          {/* Sidebar */}
          <aside className="flex flex-col border-b border-[#E5E3DB] bg-white md:border-b-0 md:border-r">
            <div className="flex h-14 items-center gap-2.5 border-b border-[#E5E3DB] px-4">
              <OrbitMark className="h-7 w-7 shrink-0 rounded-[8px]" />
              <div className="min-w-0 leading-tight">
                <div className="truncate font-display text-[13px] font-bold tracking-[-0.02em] text-[#202310]">
                  Skyline Properties
                </div>
                <div className="font-mono text-[9px] uppercase tracking-wider text-[#73756D]">
                  Sample Workspace
                </div>
              </div>
            </div>

            <nav className="flex gap-1 overflow-x-auto p-2.5 md:flex-1 md:flex-col md:overflow-visible md:p-3">
              {navItems.map((item) => {
                const active = tab === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => {
                      setTab(item.id);
                      setSelectedLeadId(null);
                    }}
                    className={`flex shrink-0 cursor-pointer items-center justify-between gap-2 rounded-xl px-3 py-2 text-[12px] font-medium transition ${
                      active
                        ? "bg-[#F7F6F2] text-[#202310] shadow-[inset_0_0_0_1px_#E5E3DB]"
                        : "text-[#73756D] hover:bg-[#FAF9F5] hover:text-[#202310]"
                    }`}
                  >
                    <span className="flex items-center gap-2.5">
                      <item.icon className={`h-3.5 w-3.5 ${active ? "text-[#202310]" : "text-[#73756D]"}`} />
                      {item.label}
                    </span>
                    {item.badge && (
                      <span
                        className={`rounded-full px-1.5 py-0.5 font-mono text-[9px] font-semibold tabular-nums ${
                          active ? "bg-[#202310] text-white" : "bg-[#F7F6F2] text-[#73756D]"
                        }`}
                      >
                        {item.badge}
                      </span>
                    )}
                  </button>
                );
              })}

              {/* Compact sidebar live card */}
              <div className="mt-auto hidden pt-4 md:block">
                <div className="rounded-xl border border-[#E5E3DB] bg-[#FAF9F5] p-3">
                  <div className="flex items-center justify-between">
                    <span className="text-[11px] font-semibold text-[#202310]">
                      Calling Status
                    </span>
                    <span
                      className={`h-2 w-2 rounded-full ${
                        callingActive ? "bg-[#F45B2A]" : "bg-[#73756D]"
                      }`}
                    />
                  </div>
                  <p className="mt-1 text-[10.5px] leading-snug text-[#73756D]">
                    {callingActive
                      ? "09:00–20:45 IST · ~30s auto-callback active."
                      : "Paused — new enquiries are saved safely."}
                  </p>
                  <Link
                    href="/request-access"
                    className="mt-2.5 flex w-full items-center justify-center gap-1.5 rounded-lg bg-[#202310] px-2.5 py-1.5 text-[10.5px] font-semibold text-white transition hover:bg-[#2c3017]"
                  >
                    Get this workspace
                    <ArrowRight className="h-3 w-3" />
                  </Link>
                </div>
              </div>
            </nav>

            <div className="hidden border-t border-[#E5E3DB] p-3 md:block">
              <div className="flex items-center gap-2">
                <span className="inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-[#202310] text-[10px] font-bold text-white">
                  RS
                </span>
                <div className="min-w-0 leading-tight">
                  <div className="truncate text-[11px] font-semibold text-[#202310]">
                    Rohan Sharma
                  </div>
                  <div className="truncate text-[9.5px] text-[#73756D]">
                    Sales Director
                  </div>
                </div>
              </div>
            </div>
          </aside>

          {/* Main Area */}
          <div className="relative min-w-0 bg-[#FAF9F5]">
            {/* Top Bar */}
            <div className="flex flex-wrap items-center justify-between gap-2.5 border-b border-[#E5E3DB] bg-white px-4 py-3 sm:px-5">
              <div className="min-w-0">
                <div className="font-display text-[15px] font-bold tracking-[-0.02em] text-[#202310]">
                  Welcome back, Rohan
                </div>
                <div className="text-[11px] text-[#73756D]">
                  {bookedIds.length} site visits booked · 3 projects live · Click any row to preview call
                </div>
              </div>

              <div className="flex items-center gap-2">
                <div className="relative hidden sm:block">
                  <Search className="pointer-events-none absolute left-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-[#73756D]" />
                  <input
                    type="text"
                    value={search}
                    onChange={(e) => {
                      setSearch(e.target.value);
                      if (tab !== "overview" && tab !== "enquiries") setTab("enquiries");
                    }}
                    placeholder="Search buyer, BHK, project..."
                    className="h-8 w-44 rounded-lg border border-[#E5E3DB] bg-[#F7F6F2] pl-8 pr-2.5 text-[11.5px] text-[#202310] outline-none transition placeholder:text-[#73756D] focus:border-[#202310]/40 focus:bg-white lg:w-52"
                  />
                </div>

                <div className="relative">
                  <button
                    type="button"
                    aria-label="Preview notifications"
                    onClick={() => setNotifOpen((v) => !v)}
                    className="relative inline-flex h-8 w-8 cursor-pointer items-center justify-center rounded-lg border border-[#E5E3DB] bg-white text-[#202310] transition hover:bg-[#F7F6F2]"
                  >
                    <Bell className="h-3.5 w-3.5" />
                    <span className="absolute -right-1 -top-1 flex h-3.5 min-w-[14px] items-center justify-center rounded-full bg-[#F45B2A] px-1 text-[8px] font-bold text-white">
                      2
                    </span>
                  </button>
                  {notifOpen && (
                    <div className="absolute right-0 top-10 z-30 w-64 rounded-xl border border-[#E5E3DB] bg-white p-3 shadow-xl">
                      <div className="mb-2 flex items-center justify-between text-[11px] font-semibold text-[#202310]">
                        <span>Recent Alerts</span>
                        <button
                          type="button"
                          onClick={() => setNotifOpen(false)}
                          className="text-[#73756D] hover:text-[#202310]"
                        >
                          <X className="h-3.5 w-3.5" />
                        </button>
                      </div>
                      <div className="space-y-2 text-[11px]">
                        <div className="rounded-lg bg-[#FAF9F5] p-2">
                          <div className="font-semibold text-[#202310]">Priya Verma booked Sat 4 PM</div>
                          <div className="text-[10px] text-[#73756D]">Skyline Residency · 3 BHK · HOT 94</div>
                        </div>
                        <div className="rounded-lg bg-[#FAF9F5] p-2">
                          <div className="font-semibold text-[#202310]">Brochure opened by Ananya</div>
                          <div className="text-[10px] text-[#73756D]">Score bumped to 76 (WARM)</div>
                        </div>
                      </div>
                    </div>
                  )}
                </div>
              </div>
            </div>

            {/* Toast feedback */}
            {toast && (
              <div className="absolute bottom-4 right-4 z-40 rounded-xl bg-[#202310] px-3.5 py-2 text-[11.5px] font-medium text-white shadow-lg">
                {toast}
              </div>
            )}

            {/* Content Area */}
            <div className="p-4 sm:p-5">
              {selectedLead && (
                <div className="mb-4 rounded-2xl border border-[#202310]/20 bg-white p-4 shadow-sm">
                  <div className="flex flex-wrap items-start justify-between gap-2 border-b border-[#E5E3DB] pb-3">
                    <div>
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="font-display text-sm font-bold text-[#202310]">
                          {selectedLead.name}
                        </span>
                        <span className="rounded-full bg-[#202310] px-2 py-0.5 font-mono text-[9.5px] font-semibold text-white">
                          {selectedLead.heat} · {selectedLead.score}
                        </span>
                        <span className="font-mono text-[10.5px] text-[#73756D]">
                          {selectedLead.phone}
                        </span>
                      </div>
                      <p className="mt-1 text-[11.5px] text-[#73756D]">{selectedLead.summary}</p>
                    </div>
                    <button
                      type="button"
                      onClick={() => setSelectedLeadId(null)}
                      className="inline-flex h-7 w-7 cursor-pointer items-center justify-center rounded-lg border border-[#E5E3DB] text-[#73756D] hover:text-[#202310]"
                    >
                      <X className="h-3.5 w-3.5" />
                    </button>
                  </div>
                  <div className="mt-3 space-y-2 text-[11.5px]">
                    {selectedLead.transcript.map((line, idx) => (
                      <div
                        key={idx}
                        className={`rounded-xl px-3 py-2 ${
                          line.role === "Agent"
                            ? "bg-[#FAF9F5] text-[#202310]"
                            : "bg-[#202310] text-white sm:ml-10"
                        }`}
                      >
                        <span className="mr-1.5 font-mono text-[9.5px] font-semibold uppercase opacity-65">
                          {line.role}:
                        </span>
                        {line.text}
                      </div>
                    ))}
                  </div>
                  <div className="mt-3 flex flex-wrap gap-2">
                    <button
                      type="button"
                      onClick={() => {
                        if (!bookedIds.includes(selectedLead.id)) {
                          setBookedIds((prev) => [...prev, selectedLead.id]);
                        }
                        showToast(`Site visit confirmed for ${selectedLead.name}`);
                      }}
                      className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg bg-[#202310] px-3 py-1.5 text-[11px] font-semibold text-white hover:bg-[#2c3017]"
                    >
                      <Check className="h-3 w-3" />
                      {bookedIds.includes(selectedLead.id) ? "Visit Booked" : "Confirm Visit"}
                    </button>
                    <button
                      type="button"
                      onClick={() => showToast(`Property Kit sent to ${selectedLead.phone}`)}
                      className="cursor-pointer rounded-lg border border-[#E5E3DB] bg-white px-3 py-1.5 text-[11px] font-semibold text-[#202310] hover:bg-[#F7F6F2]"
                    >
                      Send Property Kit
                    </button>
                  </div>
                </div>
              )}

              {/* TAB: OVERVIEW */}
              {tab === "overview" && (
                <div className="space-y-4">
                  {/* Highlights Row */}
                  <div className="flex items-center justify-between">
                    <span className="font-display text-[13px] font-bold text-[#202310]">
                      Highlights
                    </span>
                    <button
                      type="button"
                      onClick={() => showToast("Sample metrics refreshed")}
                      className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg border border-[#E5E3DB] bg-white px-2.5 py-1 text-[10.5px] font-medium text-[#202310] hover:bg-[#F7F6F2]"
                    >
                      <RefreshCw className="h-3 w-3" />
                      Refresh
                    </button>
                  </div>

                  <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
                    <div className="rounded-xl border border-[#E5E3DB] bg-white p-3.5">
                      <div className="flex items-center justify-between gap-1 text-[10.5px] font-medium text-[#73756D]">
                        <span className="truncate">Calls Placed</span>
                        <span className="rounded-full bg-[#F7F6F2] px-1.5 py-0.5 font-mono text-[9px] font-semibold text-[#202310]">
                          +18%
                        </span>
                      </div>
                      <div className="mt-2 flex items-end justify-between gap-2">
                        <span className="font-display text-2xl font-extrabold leading-none text-[#202310] tabular-nums">
                          {totalCallsDisplay}
                        </span>
                        <div className="flex h-6 items-end gap-0.5">
                          {[30, 48, 42, 68, 86, 100].map((h, i) => (
                            <span
                              key={i}
                              className="w-1.5 rounded-sm bg-[#F45B2A]"
                              style={{ height: `${h}%`, opacity: 0.45 + i * 0.1 }}
                            />
                          ))}
                        </div>
                      </div>
                    </div>

                    <div className="rounded-xl border border-[#E5E3DB] bg-white p-3.5">
                      <div className="flex items-center justify-between gap-1 text-[10.5px] font-medium text-[#73756D]">
                        <span className="truncate">Hot Buyers</span>
                        <span className="rounded-full bg-[#F7F6F2] px-1.5 py-0.5 font-mono text-[9px] font-semibold text-[#202310]">
                          +12%
                        </span>
                      </div>
                      <div className="mt-2 flex items-end justify-between gap-2">
                        <span className="font-display text-2xl font-extrabold leading-none text-[#202310] tabular-nums">
                          {range === "7d" ? 34 : range === "14d" ? 64 : 129}
                        </span>
                        <svg viewBox="0 0 60 24" className="h-6 w-14">
                          <path
                            d="M 2 20 L 14 15 L 26 17 L 38 9 L 50 11 L 58 3"
                            fill="none"
                            stroke="#F45B2A"
                            strokeWidth="2.2"
                            strokeLinecap="round"
                            strokeLinejoin="round"
                          />
                        </svg>
                      </div>
                    </div>

                    <div className="rounded-xl border border-[#E5E3DB] bg-white p-3.5">
                      <div className="flex items-center justify-between gap-1 text-[10.5px] font-medium text-[#73756D]">
                        <span className="truncate">Avg Score</span>
                        <span className="rounded-full bg-[#F7F6F2] px-1.5 py-0.5 font-mono text-[9px] font-semibold text-[#202310]">
                          +9%
                        </span>
                      </div>
                      <div className="mt-2 flex items-end justify-between gap-2">
                        <span className="font-display text-2xl font-extrabold leading-none text-[#202310] tabular-nums">
                          78%
                        </span>
                        <svg viewBox="0 0 60 24" className="h-6 w-14">
                          <path
                            d="M 2 6 Q 16 2, 26 14 T 58 12"
                            fill="none"
                            stroke="#202310"
                            strokeWidth="2"
                            strokeLinecap="round"
                          />
                        </svg>
                      </div>
                    </div>

                    <div className="rounded-xl border border-[#E5E3DB] bg-white p-3.5">
                      <div className="flex items-center justify-between gap-1 text-[10.5px] font-medium text-[#73756D]">
                        <span className="truncate">Visits Booked</span>
                        <span className="rounded-full bg-[#F7F6F2] px-1.5 py-0.5 font-mono text-[9px] font-semibold text-[#202310]">
                          +6%
                        </span>
                      </div>
                      <div className="mt-2 flex items-end justify-between gap-2">
                        <span className="font-display text-2xl font-extrabold leading-none text-[#202310] tabular-nums">
                          {range === "7d" ? "14" : range === "14d" ? "26" : "49"}
                        </span>
                        <div className="flex items-center gap-1 pb-0.5">
                          {[1, 2, 3, 4].map((d) => (
                            <span
                              key={d}
                              className={`h-3.5 w-3.5 rounded-full border ${
                                d <= 3
                                  ? "border-[#F45B2A] bg-[#F45B2A]"
                                  : "border-[#E5E3DB] bg-white"
                              }`}
                            />
                          ))}
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Middle Row: Area Chart + Donut */}
                  <div className="grid gap-3 lg:grid-cols-12">
                    <div className="rounded-xl border border-[#E5E3DB] bg-white p-4 lg:col-span-7">
                      <div className="flex flex-wrap items-start justify-between gap-2">
                        <div>
                          <div className="font-display text-[13.5px] font-bold text-[#202310]">
                            Qualification Overview
                          </div>
                          <div className="text-[10.5px] text-[#73756D]">
                            Daily enquiries &amp; buyer intent trend
                          </div>
                        </div>
                        <div className="flex flex-wrap items-center gap-1.5">
                          <select
                            value={selectedProject}
                            onChange={(e) => setSelectedProject(e.target.value)}
                            aria-label="Filter by project"
                            className="h-7 cursor-pointer rounded-lg border border-[#E5E3DB] bg-[#FAF9F5] px-2 text-[10.5px] font-medium text-[#202310] outline-none"
                          >
                            <option>All Projects</option>
                            {projects.map((p) => (
                              <option key={p.id}>{p.name}</option>
                            ))}
                          </select>
                          <select
                            value={range}
                            onChange={(e) => setRange(e.target.value as RangeKey)}
                            aria-label="Select date range"
                            className="h-7 cursor-pointer rounded-lg border border-[#E5E3DB] bg-[#FAF9F5] px-2 text-[10.5px] font-medium text-[#202310] outline-none"
                          >
                            <option value="7d">7 Days</option>
                            <option value="14d">14 Days</option>
                            <option value="30d">30 Days</option>
                          </select>
                        </div>
                      </div>

                      <div className="relative mt-3">
                        <svg viewBox={`0 0 ${W} ${H}`} className="h-40 w-full overflow-visible">
                          <defs>
                            <linearGradient id="hero-dash-area" x1="0" y1="0" x2="0" y2="1">
                              <stop offset="0%" stopColor="#F45B2A" stopOpacity="0.34" />
                              <stop offset="100%" stopColor="#F45B2A" stopOpacity="0.02" />
                            </linearGradient>
                          </defs>
                          {[0, 0.5, 1].map((t) => {
                            const y = PAD_T + plotH * t;
                            return (
                              <g key={t}>
                                <line
                                  x1={PAD_L}
                                  y1={y}
                                  x2={W - PAD_R}
                                  y2={y}
                                  stroke="#E5E3DB"
                                  strokeDasharray={t === 1 ? undefined : "3 4"}
                                />
                                <text
                                  x={PAD_L - 6}
                                  y={y + 3}
                                  textAnchor="end"
                                  className="fill-[#73756D] font-mono text-[9px]"
                                >
                                  {Math.round(maxTrend * (1 - t))}
                                </text>
                              </g>
                            );
                          })}
                          <path d={areaPath} fill="url(#hero-dash-area)" />
                          <path d={linePath} fill="none" stroke="#F45B2A" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" />
                          <line
                            x1={activeCoord.x}
                            y1={activeCoord.y}
                            x2={activeCoord.x}
                            y2={PAD_T + plotH}
                            stroke="#F45B2A"
                            strokeOpacity="0.45"
                            strokeDasharray="2 3"
                          />
                          <circle
                            cx={activeCoord.x}
                            cy={activeCoord.y}
                            r="4.5"
                            fill="#FFFFFF"
                            stroke="#F45B2A"
                            strokeWidth="2.5"
                          />
                          {coords.map((pt, i) => (
                            <rect
                              key={i}
                              x={pt.x - plotW / Math.max(2, coords.length * 2)}
                              y={PAD_T}
                              width={plotW / Math.max(1, coords.length)}
                              height={plotH}
                              fill="transparent"
                              className="cursor-pointer"
                              onMouseEnter={() => setHoverIdx(i)}
                              onClick={() => setHoverIdx(i)}
                            />
                          ))}
                        </svg>

                        {/* Hover Tooltip Card */}
                        <div className="pointer-events-none absolute left-10 top-1 rounded-xl border border-[#E5E3DB] bg-white px-2.5 py-1.5 shadow-md">
                          <div className="flex items-center gap-2 text-[10px]">
                            <span className="font-semibold text-[#202310]">{activePt.label}</span>
                            <span className="font-mono font-semibold text-[#F45B2A]">{activePt.delta}</span>
                          </div>
                          <div className="mt-0.5 text-[10.5px] font-semibold text-[#202310] tabular-nums">
                            {activePt.value} enquiries · {activePt.hotPct}% hot
                          </div>
                        </div>
                      </div>

                      <div className="mt-1 flex items-center justify-between px-6 font-mono text-[9px] text-[#73756D]">
                        {trendPoints.map((p, i) => (
                          <span
                            key={p.label}
                            className={i === activePointIdx ? "font-bold text-[#202310]" : ""}
                          >
                            {p.label}
                          </span>
                        ))}
                      </div>
                    </div>

                    {/* Right: Donut Split */}
                    <div className="flex flex-col justify-between rounded-xl border border-[#E5E3DB] bg-white p-4 lg:col-span-5">
                      <div className="flex items-center justify-between">
                        <span className="font-display text-[13.5px] font-bold text-[#202310]">
                          Source Split
                        </span>
                        <span className="rounded-md bg-[#F7F6F2] px-2 py-0.5 font-mono text-[9.5px] text-[#73756D]">
                          {range}
                        </span>
                      </div>

                      <div className="my-2 flex justify-center">
                        <div className="relative h-28 w-28">
                          <svg viewBox="0 0 110 110" className="h-full w-full -rotate-90">
                            <circle cx="55" cy="55" r={R} fill="none" stroke="#F7F6F2" strokeWidth="11" />
                            {SOURCE_SPLIT.map((seg) => {
                              const len = (seg.pct / 100) * C;
                              const dashOffset = -offset * C;
                              offset += seg.pct / 100;
                              return (
                                <circle
                                  key={seg.label}
                                  cx="55"
                                  cy="55"
                                  r={R}
                                  fill="none"
                                  stroke={seg.color}
                                  strokeWidth="11"
                                  strokeDasharray={`${len} ${C}`}
                                  strokeDashoffset={dashOffset}
                                />
                              );
                            })}
                          </svg>
                          <div className="absolute inset-0 flex flex-col items-center justify-center">
                            <span className="text-[9.5px] text-[#73756D]">Total Calls</span>
                            <span className="font-display text-lg font-extrabold text-[#202310] tabular-nums">
                              {totalCallsDisplay}
                            </span>
                          </div>
                        </div>
                      </div>

                      <div className="grid grid-cols-2 gap-x-3 gap-y-1.5 border-t border-[#E5E3DB] pt-2.5 text-[10.5px]">
                        {SOURCE_SPLIT.map((seg) => (
                          <div key={seg.label} className="flex items-center justify-between gap-1">
                            <span className="inline-flex items-center gap-1.5 truncate text-[#73756D]">
                              <span
                                className="h-2 w-2 shrink-0 rounded-full"
                                style={{ backgroundColor: seg.color }}
                              />
                              <span className="truncate">{seg.label}</span>
                            </span>
                            <span className="font-mono font-semibold text-[#202310] tabular-nums">
                              {seg.pct}%
                            </span>
                          </div>
                        ))}
                      </div>
                    </div>
                  </div>

                  {/* Bottom Row: Interactive Table + Quick Actions */}
                  <div className="grid gap-3 lg:grid-cols-12">
                    <div className="rounded-xl border border-[#E5E3DB] bg-white p-4 lg:col-span-8">
                      <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
                        <span className="font-display text-[13.5px] font-bold text-[#202310]">
                          Recent Enquiries
                        </span>
                        <div className="flex flex-wrap items-center gap-1.5">
                          <button
                            type="button"
                            onClick={() => setSortBy((s) => (s === "score" ? "latest" : "score"))}
                            className="inline-flex cursor-pointer items-center gap-1 rounded-lg border border-[#E5E3DB] bg-[#FAF9F5] px-2 py-1 text-[10.5px] font-medium text-[#202310] hover:bg-[#F7F6F2]"
                          >
                            <ArrowUpDown className="h-3 w-3" />
                            {sortBy === "score" ? "By Score" : "Latest"}
                          </button>
                          <div className="inline-flex items-center gap-1 rounded-lg border border-[#E5E3DB] bg-[#FAF9F5] px-1.5 py-0.5 text-[10px]">
                            <SlidersHorizontal className="h-3 w-3 text-[#73756D]" />
                            {(["ALL", "HOT", "WARM", "COLD"] as const).map((h) => (
                              <button
                                key={h}
                                type="button"
                                onClick={() => setHeatFilter(h)}
                                className={`cursor-pointer rounded px-1.5 py-0.5 font-mono font-semibold ${
                                  heatFilter === h
                                    ? "bg-[#202310] text-white"
                                    : "text-[#73756D] hover:text-[#202310]"
                                }`}
                              >
                                {h}
                              </button>
                            ))}
                          </div>
                        </div>
                      </div>

                      <div className="overflow-x-auto">
                        <table className="w-full text-left text-[11.5px]">
                          <thead className="border-b border-[#E5E3DB] text-[10px] uppercase tracking-wider text-[#73756D]">
                            <tr>
                              <th className="pb-2 pr-3 font-medium">Buyer</th>
                              <th className="pb-2 pr-3 font-medium">Project</th>
                              <th className="pb-2 pr-3 font-medium">Budget</th>
                              <th className="pb-2 pr-3 font-medium">Status</th>
                              <th className="pb-2 text-right font-medium">Score</th>
                            </tr>
                          </thead>
                          <tbody className="divide-y divide-[#E5E3DB]/70">
                            {filteredLeads.slice(0, 4).map((lead) => (
                              <tr
                                key={lead.id}
                                onClick={() => setSelectedLeadId(lead.id)}
                                className="cursor-pointer transition hover:bg-[#FAF9F5]"
                              >
                                <td className="py-2.5 pr-3">
                                  <div className="font-semibold text-[#202310]">{lead.name}</div>
                                  <div className="text-[10px] text-[#73756D]">{lead.bhk} · {lead.source}</div>
                                </td>
                                <td className="py-2.5 pr-3 text-[#47493E]">{lead.project}</td>
                                <td className="py-2.5 pr-3 font-mono text-[11px] text-[#202310]">{lead.budget}</td>
                                <td className="py-2.5 pr-3">
                                  <span
                                    className={`inline-flex rounded-full px-2 py-0.5 text-[10px] font-semibold ${
                                      lead.heat === "HOT"
                                        ? "bg-[#202310] text-white"
                                        : lead.heat === "WARM"
                                          ? "bg-[#F7F6F2] text-[#202310]"
                                          : "bg-[#F7F6F2] text-[#73756D]"
                                    }`}
                                  >
                                    {bookedIds.includes(lead.id) ? "Visit Booked" : lead.status}
                                  </span>
                                </td>
                                <td className="py-2.5 text-right font-mono font-bold text-[#202310] tabular-nums">
                                  {lead.score}
                                </td>
                              </tr>
                            ))}
                          </tbody>
                        </table>
                      </div>
                    </div>

                    <div className="flex flex-col justify-between rounded-xl border border-[#E5E3DB] bg-white p-4 lg:col-span-4">
                      <div>
                        <div className="font-display text-[13.5px] font-bold text-[#202310]">
                          Quick Actions
                        </div>
                        <p className="mt-0.5 text-[10.5px] text-[#73756D]">
                          Preview instant real estate actions.
                        </p>
                        <div className="mt-3 space-y-2">
                          <button
                            type="button"
                            onClick={() => setTab("projects")}
                            className="flex w-full cursor-pointer items-center justify-between rounded-lg border border-[#E5E3DB] bg-[#FAF9F5] px-3 py-2 text-[11px] font-medium text-[#202310] hover:bg-[#F7F6F2]"
                          >
                            <span className="inline-flex items-center gap-2">
                              <Building2 className="h-3.5 w-3.5 text-[#202310]" />
                              Manage 3 Projects
                            </span>
                            <ArrowRight className="h-3 w-3 text-[#73756D]" />
                          </button>
                          <button
                            type="button"
                            onClick={() => setSelectedLeadId("l1")}
                            className="flex w-full cursor-pointer items-center justify-between rounded-lg border border-[#E5E3DB] bg-[#FAF9F5] px-3 py-2 text-[11px] font-medium text-[#202310] hover:bg-[#F7F6F2]"
                          >
                            <span className="inline-flex items-center gap-2">
                              <Flame className="h-3.5 w-3.5 text-[#202310]" />
                              Read Top Transcript
                            </span>
                            <ArrowRight className="h-3 w-3 text-[#73756D]" />
                          </button>
                        </div>
                      </div>
                      <div className="mt-3 flex gap-2">
                        <button
                          type="button"
                          onClick={() => showToast("Sample call triggered (+91 98112 45018)")}
                          className="flex-1 cursor-pointer rounded-lg border border-[#E5E3DB] bg-[#F7F6F2] px-2.5 py-2 text-[11px] font-semibold text-[#202310] hover:bg-white"
                        >
                          Test Call
                        </button>
                        <Link
                          href="/request-access"
                          className="inline-flex flex-1 items-center justify-center gap-1 rounded-lg bg-[#202310] px-2.5 py-2 text-[11px] font-semibold text-white hover:bg-[#2c3017]"
                        >
                          Get Access
                          <ArrowRight className="h-3 w-3" />
                        </Link>
                      </div>
                    </div>
                  </div>
                </div>
              )}

              {/* TAB: ENQUIRIES */}
              {tab === "enquiries" && (
                <div className="rounded-xl border border-[#E5E3DB] bg-white p-4">
                  <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
                    <span className="font-display text-sm font-bold text-[#202310]">
                      All Enquiries ({filteredLeads.length})
                    </span>
                    <div className="flex flex-wrap gap-1.5">
                      {(["ALL", "HOT", "WARM", "COLD"] as const).map((h) => (
                        <button
                          key={h}
                          type="button"
                          onClick={() => setHeatFilter(h)}
                          className={`cursor-pointer rounded-lg px-2.5 py-1 font-mono text-[10px] font-semibold ${
                            heatFilter === h
                              ? "bg-[#202310] text-white"
                              : "bg-[#F7F6F2] text-[#73756D] hover:text-[#202310]"
                          }`}
                        >
                          {h}
                        </button>
                      ))}
                    </div>
                  </div>
                  <div className="divide-y divide-[#E5E3DB]">
                    {filteredLeads.map((lead) => (
                      <button
                        key={lead.id}
                        type="button"
                        onClick={() => setSelectedLeadId(lead.id)}
                        className="flex w-full cursor-pointer flex-wrap items-center justify-between gap-3 py-3 text-left transition hover:bg-[#FAF9F5]"
                      >
                        <div>
                          <div className="flex items-center gap-2">
                            <span className="text-xs font-bold text-[#202310]">{lead.name}</span>
                            <span className="rounded-full bg-[#F7F6F2] px-2 py-0.5 font-mono text-[9.5px] font-semibold text-[#202310]">
                              {lead.heat} · {lead.score}
                            </span>
                          </div>
                          <div className="mt-0.5 text-[11px] text-[#73756D]">
                            {lead.project} · {lead.bhk} · {lead.budget} · {lead.source}
                          </div>
                        </div>
                        <span className="text-[11px] font-medium text-[#202310] underline decoration-[#E5E3DB] underline-offset-4">
                          View call →
                        </span>
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {/* TAB: PROJECTS */}
              {tab === "projects" && (
                <div className="grid gap-3 md:grid-cols-3">
                  {projects.map((p) => (
                    <div key={p.id} className="flex flex-col justify-between rounded-xl border border-[#E5E3DB] bg-white p-4">
                      <div>
                        <div className="flex items-start justify-between gap-2">
                          <span className="inline-flex h-8 w-8 items-center justify-center rounded-lg bg-[#202310] text-white">
                            <Building2 className="h-4 w-4" />
                          </span>
                          <button
                            type="button"
                            onClick={() => {
                              setProjects((prev) =>
                                prev.map((item) =>
                                  item.id === p.id ? { ...item, autoDial: !item.autoDial } : item
                                )
                              );
                              showToast(`${p.name} auto-call ${p.autoDial ? "paused" : "enabled"}`);
                            }}
                            className={`cursor-pointer rounded-full px-2.5 py-0.5 text-[10px] font-semibold ${
                              p.autoDial
                                ? "bg-[#202310] text-white"
                                : "border border-[#E5E3DB] bg-[#F7F6F2] text-[#73756D]"
                            }`}
                          >
                            {p.autoDial ? "Auto-call ON" : "Paused"}
                          </button>
                        </div>
                        <div className="mt-3 font-display text-sm font-bold text-[#202310]">
                          {p.name}
                        </div>
                        <div className="text-[11px] text-[#73756D]">{p.city} · {p.bhk}</div>
                        <div className="mt-2 font-mono text-xs font-semibold text-[#202310]">
                          {p.priceRange}
                        </div>
                        <div className="mt-1 font-mono text-[9.5px] text-[#73756D]">
                          RERA: {p.rera}
                        </div>
                      </div>
                      <div className="mt-4 flex items-center justify-between border-t border-[#E5E3DB] pt-2.5 text-[10.5px] text-[#73756D]">
                        <span>{p.adForms} ad forms</span>
                        <span className="font-semibold text-[#202310]">{p.enquiries} enquiries</span>
                      </div>
                    </div>
                  ))}
                </div>
              )}

              {/* TAB: VISITS */}
              {tab === "visits" && (
                <div className="rounded-xl border border-[#E5E3DB] bg-white p-4">
                  <div className="mb-3 font-display text-sm font-bold text-[#202310]">
                    Upcoming Site Visits
                  </div>
                  <div className="space-y-2.5">
                    {SEED_LEADS.filter((l) => bookedIds.includes(l.id)).map((lead) => (
                      <div
                        key={lead.id}
                        className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-[#E5E3DB] bg-[#FAF9F5] p-3 text-xs"
                      >
                        <div>
                          <div className="font-bold text-[#202310]">
                            {lead.name} — {lead.project}
                          </div>
                          <div className="text-[11px] text-[#73756D]">
                            {lead.bhk} · {lead.budget} · {lead.phone}
                          </div>
                        </div>
                        <span className="inline-flex items-center gap-1.5 rounded-full bg-[#202310] px-3 py-1 font-mono text-[10px] font-semibold text-white">
                          <Clock className="h-3 w-3" />
                          {lead.visitSlot || "Tomorrow, 11:00 AM"}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* TAB: SETTINGS */}
              {tab === "settings" && (
                <div className="grid gap-3 md:grid-cols-2">
                  <div className="rounded-xl border border-[#E5E3DB] bg-white p-4">
                    <div className="font-display text-sm font-bold text-[#202310]">
                      Calling Guardrails
                    </div>
                    <p className="mt-1 text-[11px] text-[#73756D]">
                      Toggle automated calling across all Skyline Properties campaigns.
                    </p>
                    <button
                      type="button"
                      onClick={() => {
                        setCallingActive((v) => !v);
                        showToast(`Auto-calling ${callingActive ? "paused" : "resumed"}`);
                      }}
                      className={`mt-4 inline-flex cursor-pointer items-center gap-2 rounded-xl px-4 py-2 text-xs font-semibold transition ${
                        callingActive
                          ? "bg-[#202310] text-white"
                          : "border border-[#E5E3DB] bg-[#F7F6F2] text-[#202310]"
                      }`}
                    >
                      <Phone className="h-3.5 w-3.5" />
                      {callingActive ? "Active · Click to Pause" : "Paused · Click to Resume"}
                    </button>
                    <div className="mt-3 text-[11px] text-[#73756D]">
                      Hours: <strong className="text-[#202310]">09:00–20:45 IST</strong> · Call limit:{" "}
                      <strong className="text-[#202310]">3 min</strong>
                    </div>
                  </div>
                  <div className="rounded-xl border border-[#E5E3DB] bg-white p-4">
                    <div className="font-display text-sm font-bold text-[#202310]">
                      Voice Language
                    </div>
                    <p className="mt-1 text-[11px] text-[#73756D]">
                      Choose the default language for new buyer callbacks.
                    </p>
                    <div className="mt-4 flex flex-wrap gap-2">
                      {(["Hinglish", "Hindi", "English"] as const).map((lang) => (
                        <button
                          key={lang}
                          type="button"
                          onClick={() => {
                            setVoiceLang(lang);
                            showToast(`Default voice set to ${lang}`);
                          }}
                          className={`cursor-pointer rounded-xl px-3.5 py-2 text-xs font-semibold transition ${
                            voiceLang === lang
                              ? "bg-[#202310] text-white"
                              : "border border-[#E5E3DB] bg-[#FAF9F5] text-[#202310]"
                          }`}
                        >
                          {lang}
                        </button>
                      ))}
                    </div>
                    <div className="mt-3 inline-flex items-center gap-1.5 text-[11px] text-[#73756D]">
                      <PhoneCall className="h-3.5 w-3.5 text-[#202310]" />
                      Agent voice: <strong className="text-[#202310]">Priya ({voiceLang})</strong>
                    </div>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
