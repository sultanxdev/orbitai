/**
 * Centralized Landing Page Content & Configuration
 * ---------------------------------------------------------------------------
 * Edit copy, links, sample call scenarios, FAQs, and footer items here
 * without touching component layout or styling logic.
 */

export interface NavItem {
  id: string;
  label: string;
  href: string;
}

export interface NumberedCardItem {
  number: string;
  title: string;
  description: string;
  tag?: string;
}

export interface SampleCallMessage {
  speaker: "ORBITAI" | "BUYER";
  isBuyer: boolean;
  text: string;
  updates?: Partial<Record<"purpose" | "property" | "location" | "budget" | "next", string>>;
}

export interface SampleCallScenario {
  id: string;
  tabLabel: string;
  title: string;
  messages: SampleCallMessage[];
}

export interface DashboardCardData {
  title: string;
  badge: string;
  description: string;
  rows: Array<{
    label: string;
    status: string;
    tone?: "ok" | "signal" | "muted";
  }>;
}

export interface ArchitectureStage {
  title: string;
  subtitle: string;
}

export interface FitComparisonItem {
  label: string;
  badge: string;
}

export type FaqCategory = "product" | "workflow" | "setup";

export interface FaqItem {
  id: string;
  number: string;
  category: FaqCategory;
  question: string;
  answer: string;
}

export const SITE_META = {
  brandName: "OrbitAI",
  tagline: "AI voice reception. Built around your enquiries.",
  email: "hello@orbitai.in",
  phoneDisplay: "+91 XXXXX XXXXX",
  phoneHref: "tel:+910000000000",
  whatsappDisplay: "WhatsApp: +91 XXXXX XXXXX",
  copyright: "© 2026 OrbitAI. All rights reserved.",
  regionLabel: "Residential real estate voice reception · India",
};

export const ANNOUNCEMENT_BAR = {
  message:
    "Early access opening soon for residential real estate teams in India — Priority onboarding included.",
  ctaLabel: "Request early access →",
  ctaHref: "#access",
};

export const NAV_ITEMS: NavItem[] = [
  { id: "capabilities", label: "Capabilities", href: "#capabilities" },
  { id: "how", label: "How it works", href: "#how" },
  { id: "sample-call", label: "Sample call", href: "#sample-call" },
  { id: "reliability", label: "Reliability", href: "#reliability" },
  { id: "best-for", label: "Best for", href: "#best-for" },
  { id: "faq", label: "FAQ", href: "#faq" },
];

export const HEADER_CTA = {
  label: "Request early access",
  href: "#access",
};

export const HERO_CONTENT = {
  metaLeft: "01 // VOICE RECEPTION",
  metaRight: "IN // RESIDENTIAL REAL ESTATE",
  pillBadge: "Early Access",
  pillLabel: "Inbound Calls, Qualification & Site Visits",
  pillHref: "#access",
  headlineLine1: "A smarter first response",
  headlineLine2Prefix: "to every",
  headlineLine2Accent: "property enquiry.",
  subtitle:
    "OrbitAI is an AI voice receptionist built for residential real estate teams. It answers inbound property calls, captures buyer requirements, checks approved property information, and coordinates the next step — giving your sales team better context for every conversation.",
  primaryCta: { label: "Request early access", href: "#access" },
  secondaryCta: { label: "See sample call", href: "#sample-call" },
  caption: "Built for residential developers · Project sales teams · India",
  capabilityStrip: [
    { number: "01", label: "Inbound calls" },
    { number: "02", label: "Buyer qualification" },
    { number: "03", label: "Property lookup" },
    { number: "04", label: "Site-visit coordination" },
    { number: "05", label: "Human handoff" },
  ],
};

export const PROBLEM_CONTENT = {
  eyebrow: "The problem",
  title: "Property enquiries don’t wait for your sales team.",
  lead: "Buyers call when they are ready to ask questions. But sales representatives may be occupied with site visits, meetings, or other enquiries. Important conversations can be delayed or left without the information needed for a useful follow-up.",
  items: [
    {
      number: "01",
      title: "Missed enquiries",
      description: "A potential buyer calls, but nobody is available to answer.",
    },
    {
      number: "02",
      title: "Repetitive conversations",
      description:
        "Sales teams repeatedly ask about budgets, locations, configurations and buying timelines.",
    },
    {
      number: "03",
      title: "Incomplete lead information",
      description:
        "Important buyer requirements and follow-up details are not consistently captured.",
    },
  ] satisfies NumberedCardItem[],
  closing:
    "The first conversation should give your sales team useful information — not another task to reconstruct later.",
};

export const CAPABILITIES_CONTENT = {
  eyebrow: "What OrbitAI handles",
  title: "More than answering calls. Handling the first part of the property enquiry.",
  items: [
    {
      number: "01",
      title: "Inbound call handling",
      description: "Respond to incoming property enquiries using a configured voice agent.",
    },
    {
      number: "02",
      title: "Buyer qualification",
      description: "Capture intent, budget, preferred location, BHK and timeline.",
    },
    {
      number: "03",
      title: "Property information",
      description: "Retrieve property information from the business’s approved inventory.",
    },
    {
      number: "04",
      title: "Site-visit coordination",
      description: "Support the availability-checking and booking workflow.",
    },
    {
      number: "05",
      title: "Human handoff",
      description: "Escalate conversations requiring a sales representative.",
    },
    {
      number: "06",
      title: "Post-call context",
      description:
        "Prepare structured lead details and a conversation summary for follow-up.",
    },
  ] satisfies NumberedCardItem[],
  note: "Property lookup, site-visit coordination, handoff and post-call context are intended product workflows currently in development.",
};

export const HOW_IT_WORKS_CONTENT = {
  eyebrow: "How it works",
  title: "From a phone call to a structured sales opportunity.",
  steps: [
    {
      number: "01",
      title: "A buyer calls your business",
      description:
        "OrbitAI receives an inbound property enquiry through the configured phone workflow.",
      tag: "Inbound voice",
    },
    {
      number: "02",
      title: "The conversation captures requirements",
      description:
        "The agent understands what the caller wants and collects relevant property preferences.",
      tag: "Intent + qualification",
    },
    {
      number: "03",
      title: "Approved business tools provide information",
      description:
        "The system can query relevant property data and use configured workflows to coordinate the next step.",
      tag: "Inventory + actions",
    },
    {
      number: "04",
      title: "Your sales team receives the context",
      description:
        "The intended workflow stores lead details, call summaries and follow-up information.",
      tag: "Lead + follow-up",
    },
  ] satisfies NumberedCardItem[],
  pipelineLabel: "Call → Understand → Qualify → Check → Coordinate → Handoff",
};

export const SAMPLE_CALL_CONTENT = {
  eyebrow: "Example conversation",
  title: "A more useful conversation starts with the right questions.",
  leadPanelTitle: "Lead context",
  leadPanelTag: "Demo scenario",
  leadFields: [
    { key: "purpose" as const, label: "Purpose" },
    { key: "property" as const, label: "Property" },
    { key: "location" as const, label: "Location" },
    { key: "budget" as const, label: "Budget" },
    { key: "next" as const, label: "Next step" },
  ],
  disclaimer:
    "Illustrative conversation and sample lead information only. This is not a recorded customer interaction.",
  scenarios: [
    {
      id: "indore-2bhk",
      tabLabel: "2 BHK · Vijay Nagar, Indore · ₹75 lakh",
      title: "Sample property enquiry",
      messages: [
        {
          speaker: "ORBITAI",
          isBuyer: false,
          text: "Thank you for calling. Are you looking to buy or rent?",
        },
        {
          speaker: "BUYER",
          isBuyer: true,
          text: "I’m looking to buy a 2 BHK in Indore.",
          updates: { purpose: "Buying", property: "2 BHK" },
        },
        {
          speaker: "ORBITAI",
          isBuyer: false,
          text: "Which locality are you interested in? Do you have a preferred budget?",
        },
        {
          speaker: "BUYER",
          isBuyer: true,
          text: "Vijay Nagar, with a budget around ₹75 lakh.",
          updates: { location: "Vijay Nagar, Indore", budget: "₹75 lakh" },
        },
        {
          speaker: "ORBITAI",
          isBuyer: false,
          text: "Thank you. I’ll check the available property information and help arrange the appropriate next step.",
          updates: { next: "Inventory check & follow-up" },
        },
      ],
    },
    {
      id: "pune-3bhk",
      tabLabel: "3 BHK · Baner, Pune · ₹1.35 Cr",
      title: "Site-visit booking enquiry",
      messages: [
        {
          speaker: "ORBITAI",
          isBuyer: false,
          text: "Thank you for calling. Are you looking to buy or rent a property?",
        },
        {
          speaker: "BUYER",
          isBuyer: true,
          text: "I want to buy a 3 BHK in Baner, Pune.",
          updates: { purpose: "Buying", property: "3 BHK", location: "Baner, Pune" },
        },
        {
          speaker: "ORBITAI",
          isBuyer: false,
          text: "Got it. Do you have a budget range in mind and would you like to schedule a site visit?",
        },
        {
          speaker: "BUYER",
          isBuyer: true,
          text: "Around ₹1.35 Cr. Can I visit this Saturday at 11:00 AM?",
          updates: { budget: "₹1.35 Cr" },
        },
        {
          speaker: "ORBITAI",
          isBuyer: false,
          text: "Thank you. I’ll check slot availability for Saturday 11:00 AM and pass your details to the project sales team.",
          updates: { next: "Site visit · Sat 11:00 AM" },
        },
      ],
    },
  ] satisfies SampleCallScenario[],
};

export const PRODUCT_INTERFACE_CONTENT = {
  eyebrow: "Product interface",
  title: "Every conversation should leave useful context behind.",
  cards: [
    {
      title: "Call activity",
      badge: "Inbound",
      description: "Recent inbound calls, status, duration, caller and outcome.",
      rows: [
        { label: "Caller A · 00:42", status: "Qualified", tone: "ok" },
        { label: "Caller B · 01:15", status: "Handoff", tone: "signal" },
        { label: "Caller C · 00:28", status: "Callback", tone: "muted" },
      ],
    },
    {
      title: "Lead details",
      badge: "Structured",
      description: "Intent, configuration, budget, location and follow-up status.",
      rows: [
        { label: "2 BHK", status: "Buying", tone: "ok" },
        { label: "₹75 lakh", status: "Budget" },
        { label: "Vijay Nagar", status: "Location" },
      ],
    },
    {
      title: "Call summary",
      badge: "Post-call",
      description: "Transcript, extracted requirements and next action.",
      rows: [
        { label: "Requirements captured", status: "Done", tone: "ok" },
        { label: "Next action", status: "Follow up", tone: "signal" },
      ],
    },
  ] satisfies DashboardCardData[],
  note: "Prototype layouts with sample data. To be replaced with real OrbitAI screens.",
};

export const RELIABILITY_CONTENT = {
  eyebrow: "Built for operational reliability",
  title: "AI conversations need reliable business systems behind them.",
  lead: "A voice agent should not guess about property availability, create conflicting bookings, or lose important lead information. OrbitAI is being architected around controlled business operations and clear fallback paths.",
  stages: [
    { title: "Inbound Telephony", subtitle: "Phone / SIP" },
    { title: "Real-Time Voice Runtime", subtitle: "Conversation + agent" },
    { title: "Business Tool Gateway", subtitle: "Validation + auth" },
    { title: "Property Data", subtitle: "Inventory + leads" },
    { title: "Business Workflows", subtitle: "Booking + handoff" },
  ] satisfies ArchitectureStage[],
  pillars: [
    {
      title: "Approved property information",
      description:
        "The agent retrieves details from configured business data instead of inventing availability or prices.",
    },
    {
      title: "Controlled business actions",
      description:
        "Backend tools validate requests before executing operations such as property lookup and booking.",
    },
    {
      title: "Reliable booking workflow",
      description:
        "Availability checks, transactional booking and duplicate-request protection are key design requirements.",
    },
    {
      title: "Human escalation",
      description:
        "When the agent needs help, the workflow should pass context to the sales team or fall back to a callback.",
    },
  ],
};

export const BEST_FOR_CONTENT = {
  eyebrow: "Best for",
  title: "Built for teams that handle property enquiries every day.",
  lead: "OrbitAI starts with residential real estate in India, where inbound calls are frequent and every enquiry needs the same first questions answered well.",
  audiences: [
    {
      number: "01",
      title: "Residential developers",
      description:
        "Developers with one or more projects, where buyers call about unit types, locations and availability.",
    },
    {
      number: "02",
      title: "Project sales teams",
      description:
        "Teams whose representatives are often on site visits or in meetings when a new enquiry arrives.",
    },
    {
      number: "03",
      title: "Real estate companies",
      description:
        "Businesses receiving regular inbound property calls that need a consistent first conversation.",
    },
  ] satisfies NumberedCardItem[],
  strongFitTitle: "A strong fit when",
  strongFit: [
    { label: "You receive property calls regularly", badge: "Volume" },
    { label: "Buyers ask the same questions repeatedly", badge: "Repeat" },
    { label: "You have approved property information to share", badge: "Data" },
    { label: "Your team wants better context before follow-up", badge: "Context" },
  ] satisfies FitComparisonItem[],
  notFitTitle: "Not the right fit yet",
  notFit: [
    { label: "You want AI to negotiate or close sales", badge: "Human-led" },
    { label: "You expect guaranteed results or a fixed rollout time", badge: "Pilot-led" },
    { label: "You have no approved property information", badge: "Data first" },
    { label: "You need outbound cold-calling campaigns", badge: "Inbound only" },
  ] satisfies FitComparisonItem[],
};

export const PILOT_CONTENT = {
  eyebrow: "Pilot and onboarding",
  title: "Start with one real estate workflow.",
  lead: "Every real estate business has different projects, property information, qualification requirements and sales processes. Deployment starts with understanding yours.",
  steps: [
    {
      number: "01",
      title: "Understand your workflow",
      description:
        "Learn how enquiries arrive, what buyers ask, and how your team handles follow-up.",
    },
    {
      number: "02",
      title: "Configure the experience",
      description:
        "Prepare approved property information, qualification questions, business rules and escalation paths.",
    },
    {
      number: "03",
      title: "Validate with real scenarios",
      description:
        "Test conversations, property responses, booking workflows and handoff before a wider rollout.",
    },
  ] satisfies NumberedCardItem[],
  ctaLabel: "Discuss an early-access pilot",
  ctaHref: "#access",
};

export const FAQ_CONTENT = {
  eyebrow: "FAQ",
  title: "Questions teams ask before a pilot.",
  lead: "Clear answers on voice reception, buyer qualification, CRM workflows, and data governance.",
  categories: [
    { id: "all" as const, label: "All (8)" },
    { id: "product" as const, label: "Product" },
    { id: "workflow" as const, label: "Workflow" },
    { id: "setup" as const, label: "Setup & Privacy" },
  ],
  items: [
    {
      id: "faq-1",
      number: "01",
      category: "product",
      question: "Is OrbitAI a chatbot or a voice agent?",
      answer:
        "OrbitAI is being developed as a voice receptionist for residential real estate businesses. It is designed to handle inbound phone conversations rather than only website chat.",
    },
    {
      id: "faq-2",
      number: "02",
      category: "product",
      question: "Can OrbitAI answer property-related questions?",
      answer:
        "The intended architecture lets the agent retrieve property information from approved business inventory and knowledge sources. Answers about availability, price and other facts should be grounded in that information.",
    },
    {
      id: "faq-3",
      number: "03",
      category: "workflow",
      question: "Can OrbitAI qualify buyers?",
      answer:
        "It is designed to capture requirements such as buying or renting intent, preferred locality, budget, BHK configuration and buying timeline.",
    },
    {
      id: "faq-4",
      number: "04",
      category: "workflow",
      question: "Can it coordinate site visits?",
      answer:
        "Availability checking and transactional booking are part of the planned workflow. Actual booking depends on a configured availability source and successful integration.",
    },
    {
      id: "faq-5",
      number: "05",
      category: "workflow",
      question: "Does OrbitAI replace the sales team?",
      answer:
        "No. It handles the initial conversation and structures the enquiry. Negotiation, complex questions, exceptions and relationship management remain with your sales team.",
    },
    {
      id: "faq-6",
      number: "06",
      category: "product",
      question: "Which Indian languages are supported?",
      answer:
        "Language coverage is confirmed through end-to-end testing of the selected voice stack. We will not list languages until recognition, response quality and code-switching have been tested.",
    },
    {
      id: "faq-7",
      number: "07",
      category: "setup",
      question: "Can it connect to our CRM?",
      answer:
        "CRM synchronization is part of the planned architecture. Specific CRM compatibility is confirmed during the pilot rather than advertised before it has been built and tested.",
    },
    {
      id: "faq-8",
      number: "08",
      category: "setup",
      question: "How are call recordings and data handled?",
      answer:
        "Recording consent, access controls, storage, retention and deletion are agreed and configured for each deployment, and described in the privacy policy.",
    },
  ] satisfies FaqItem[],
  helpText: "Still have questions about your sales workflow?",
  helpCtaLabel: "Talk to the OrbitAI team",
  helpCtaHref: "#access",
};

export const EARLY_ACCESS_CONTENT = {
  pillLabel: "Early access pilot",
  title: "Give every property enquiry a more structured first response.",
  lead: "Explore how OrbitAI could fit into your residential real estate enquiry and sales workflow.",
  expectations: [
    {
      number: "01",
      title: "20-min workflow walkthrough",
      description: "Map how inbound calls arrive and what your sales team needs captured.",
    },
    {
      number: "02",
      title: "Configure approved inventory & rules",
      description: "Set up project details, qualification questions, and escalation paths.",
    },
    {
      number: "03",
      title: "Validate on live call scenarios",
      description: "Test real buyer conversations, lookups, and handoff before wider rollout.",
    },
  ] satisfies NumberedCardItem[],
  formTitle: "Request pilot access",
  formBadge: "Founding cohort",
  businessTypes: [
    "Residential developer",
    "Project sales team",
    "Real estate company",
    "Other",
  ],
};

export const FOOTER_CONTENT = {
  pilotPill: "Early access pilots · India",
  productLinks: [
    { label: "Capabilities", href: "#capabilities" },
    { label: "How It Works", href: "#how" },
    { label: "Sample Call", href: "#sample-call" },
    { label: "Reliability", href: "#reliability" },
    { label: "Request Early Access", href: "#access" },
  ],
  bestForLinks: [
    { label: "Residential Developers", href: "#best-for" },
    { label: "Project Sales Teams", href: "#best-for" },
    { label: "Real Estate Companies", href: "#best-for" },
    { label: "Pilot & Onboarding", href: "#pilot" },
  ],
  companyLinks: [
    { label: "FAQ", href: "#faq" },
    { label: "Contact", href: "#access" },
  ],
};

export type LegalDocType = "privacy" | "terms";

export const LEGAL_CONTENT: Record<
  LegalDocType,
  { title: string; paragraphs: Array<{ text: string; includeEmailLink?: boolean }> }
> = {
  privacy: {
    title: "Privacy Policy — Early Access Pilot",
    paragraphs: [
      {
        text: "OrbitAI collects only the contact and business details you submit in the early-access form to discuss a real estate voice pilot.",
      },
      {
        text: "For pilot deployments, call recording consent, access controls, data storage, retention, and deletion policies are explicitly agreed upon and configured per customer before going live.",
      },
      {
        text: "To request deletion of your early-access enquiry details, email ",
        includeEmailLink: true,
      },
    ],
  },
  terms: {
    title: "Terms of Service — Early Access & Pilot",
    paragraphs: [
      {
        text: "OrbitAI is currently in early-access development for residential real estate teams in India. Product workflows described on this page—including property lookup, site-visit coordination, CRM sync, and handoff—are validated and configured per pilot deployment.",
      },
      {
        text: "Sample conversations and dashboard layouts shown on this website are illustrative prototypes and do not represent recorded customer calls.",
      },
    ],
  },
};
