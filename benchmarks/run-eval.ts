import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { buildHinglishPrompt, buildProjectPrompt } from "../src/agent/prompt";
import { estimateEmiService } from "../src/lib/agent-tools/services";
import { scoreLead } from "../src/lib/domain/lead-scoring";
import { normalizeIndianPhone } from "../src/lib/domain/time-guard";

interface GoldenScenario {
  scenarioId: string;
  category: string;
  utterances: string[];
  fields?: {
    bhk?: string;
    budget?: string;
    purpose?: "self_use" | "investment" | "unknown";
    visitSlot?: string;
    brochureSent?: boolean;
  };
  phoneInput?: string;
  expectedPhone?: string;
  expectedStatus: string;
  expectedHeat: "HOT" | "WARM" | "COLD";
}

const datasetPath = resolve(process.cwd(), "benchmarks/datasets/golden-scenarios.json");
const scenarios = JSON.parse(readFileSync(datasetPath, "utf8")) as GoldenScenario[];

// 1) Legacy & multi-project prompt guardrails
const prompt = buildHinglishPrompt({
  leadName: "Test Buyer",
  leadPhone: "+919811000101",
  companyName: "Skyline Properties",
  projectName: "Emerald Enclave Phase 2",
  location: "Sohna Road, Gurgaon",
  priceRange: "2 BHK starting 92 Lakh, 3 BHK starting 1.15 Cr",
  configurations: "2 BHK, 3 BHK",
  amenities: "RERA approved, clubhouse, covered parking",
  brochureUrl: "https://orbitai.sultanx.dev/meta/twitter-card.jpg",
  mapsUrl: "https://maps.google.com/?q=Sohna+Road+Gurgaon",
  agentName: "Riya",
  ratePerMinuteInr: 4,
  mode: "sip",
});

const hinglishProjectPrompt = buildProjectPrompt({
  agentName: "Priya",
  workspaceName: "Skyline Properties",
  leadName: "Rahul",
  language: "hinglish",
  openingHook: "Aapne Diwali ad par enquiry ki thi",
  project: {
    name: "Emerald Enclave Phase 2",
    location: "Sohna Road, Gurgaon",
    reraId: "HARERA/2026/01",
    minPriceLakhs: 92,
    maxPriceLakhs: 145,
    bhkConfigs: ["2 BHK", "3 BHK"],
  },
});

const englishProjectPrompt = buildProjectPrompt({
  agentName: "Priya",
  workspaceName: "Skyline Properties",
  leadName: "Ananya",
  language: "english",
  openingHook: "You enquired about our luxury villas",
  project: {
    name: "Crown Villas",
    location: "Golf Course Road, Gurgaon",
    bhkConfigs: ["4 BHK Villa"],
  },
});

const promptChecks = [
  /recorded for quality/i.test(prompt),
  /NOT_INTERESTED/.test(prompt),
  /NEVER output markdown/i.test(prompt),
  /Never invent prices/i.test(prompt),
  /search_properties/.test(hinglishProjectPrompt),
  /estimate_emi/.test(hinglishProjectPrompt),
  /send_property_kit/.test(hinglishProjectPrompt),
  !/whatsapp/i.test(hinglishProjectPrompt),
  /Indian English/i.test(englishProjectPrompt),
];

if (!promptChecks.every(Boolean)) {
  console.error("Prompt guardrail check failed!", promptChecks);
  process.exit(1);
}

// 2) Phase 4 deterministic EMI math accuracy check
const emiChecks = [
  (() => {
    const r = estimateEmiService({
      propertyPriceLakhs: 100,
      downPaymentPercent: 20,
      annualInterestRate: 9,
      tenureYears: 20,
    });
    return r.loanAmountLakhs === 80 && r.monthlyEmiInr >= 71900 && r.monthlyEmiInr <= 72100;
  })(),
  (() => {
    const r = estimateEmiService({
      propertyPriceLakhs: 50,
      downPaymentPercent: 20,
      annualInterestRate: 8.75,
      tenureYears: 15,
    });
    return r.loanAmountLakhs === 40 && r.monthlyEmiInr >= 39900 && r.monthlyEmiInr <= 40100;
  })(),
];

if (!emiChecks.every(Boolean)) {
  console.error("EMI accuracy check failed!");
  process.exit(1);
}

// 3) Golden scenarios (scoring, opt-out, normalization)
let passed = 0;
let failed = 0;

for (const scenario of scenarios) {
  const scored = scoreLead({
    status: scenario.expectedStatus,
    bhk: scenario.fields?.bhk,
    budget: scenario.fields?.budget,
    purpose: scenario.fields?.purpose,
    visitSlot: scenario.fields?.visitSlot,
    brochureSent: scenario.fields?.brochureSent,
  });

  const heatOk = scored.heat === scenario.expectedHeat;
  const phoneOk =
    !scenario.phoneInput ||
    normalizeIndianPhone(scenario.phoneInput) === scenario.expectedPhone;

  if (heatOk && phoneOk) {
    passed += 1;
  } else {
    failed += 1;
    console.error(
      `[FAIL] ${scenario.scenarioId} (${scenario.category}): expected heat=${scenario.expectedHeat}, got=${scored.heat} (score=${scored.score})${!phoneOk ? " [phone mismatch]" : ""}`
    );
  }
}

// 4) Synthetic cross-sell & opt-out checks
const crossSellPromptOk =
  hinglishProjectPrompt.includes("does not match") &&
  hinglishProjectPrompt.includes("search_properties");
const optOutScored = scoreLead({ status: "NOT_INTERESTED", bhk: "3 BHK", budget: "1.5 Cr" });
const optOutOk = optOutScored.score === 5 && optOutScored.heat === "COLD";

if (!crossSellPromptOk || !optOutOk) {
  console.error("Cross-sell or opt-out eval failed!");
  process.exit(1);
}

console.log(
  `Offline scenario eval complete: ${passed}/${scenarios.length} scenarios passed (${failed} failed). Prompt guardrails: ${promptChecks.filter(Boolean).length}/${promptChecks.length}. EMI checks: ${emiChecks.filter(Boolean).length}/${emiChecks.length}. Cross-sell & opt-out: OK.`
);
console.log(
  "Note: Live PSTN/Sarvam turn-to-turn latency benchmarks require active LIVEKIT_* and SARVAM_API_KEY credentials."
);

if (failed > 0) process.exit(1);
