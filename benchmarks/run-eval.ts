import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { buildHinglishPrompt } from "../src/agent/prompt";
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

// Sanity-check prompt guardrails once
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

const promptChecks = [
  /recorded for quality/i.test(prompt),
  /NOT_INTERESTED/.test(prompt),
  /NEVER output markdown/i.test(prompt),
  /Never invent prices/i.test(prompt),
];

if (!promptChecks.every(Boolean)) {
  console.error("Prompt guardrail check failed!");
  process.exit(1);
}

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

console.log(
  `Offline scenario eval complete: ${passed}/${scenarios.length} passed (${failed} failed). Prompt guardrails: ${promptChecks.filter(Boolean).length}/${promptChecks.length}.`
);
console.log(
  "Note: Live PSTN/Sarvam turn-to-turn latency benchmarks require active LIVEKIT_* and SARVAM_API_KEY credentials."
);

if (failed > 0) process.exit(1);
