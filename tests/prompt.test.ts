import test from "node:test";
import assert from "node:assert/strict";
import { buildHinglishPrompt } from "../src/agent/prompt.js";

test("buildHinglishPrompt embeds company & building facts with compliance rules", () => {
  const prompt = buildHinglishPrompt({
    leadName: "Aarav",
    leadPhone: "+919811000101",
    companyName: "Skyline Properties",
    projectName: "Emerald Enclave Phase 2",
    location: "Sohna Road, Gurgaon",
    priceRange: "3 BHK starting 1.15 Cr",
    configurations: "2 BHK, 3 BHK",
    amenities: "RERA approved, clubhouse",
    brochureUrl: "https://example.com/brochure.pdf",
    mapsUrl: "https://maps.google.com/?q=Gurgaon",
    agentName: "Riya",
    ratePerMinuteInr: 4,
    mode: "web_demo",
  });

  assert.match(prompt, /Skyline Properties/);
  assert.match(prompt, /Emerald Enclave Phase 2/);
  assert.match(prompt, /RERA approved, clubhouse/);
  assert.match(prompt, /recorded for quality/i);
  assert.match(prompt, /Hinglish/);
  assert.match(prompt, /save_lead/);
  assert.match(prompt, /send_property_kit/);
  assert.match(prompt, /end_call/);
});
