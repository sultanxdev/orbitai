import "dotenv/config";
import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

async function main() {
  const company = await prisma.companyProfile.upsert({
    where: { id: "default" },
    update: {},
    create: {
      id: "default",
      companyName: "Skyline Properties",
      projectName: "Emerald Enclave Phase 2",
      location: "Sohna Road, Gurgaon",
      priceRange: "2 BHK starting 92 Lakh, 3 BHK starting 1.15 Cr",
      configurations: "2 BHK (1,240 sq ft), 3 BHK (1,680 sq ft)",
      amenities:
        "RERA approved, ready to move, clubhouse, swimming pool, covered parking, 24x7 security",
      brochureUrl: "https://orbitai.sultanx.dev/meta/twitter-card.jpg",
      mapsUrl: "https://maps.google.com/?q=Sohna+Road+Gurgaon",
      agentName: "Riya",
      ratePerMinuteInr: 4,
    },
  });

  // Layer 1: Workspace (single agency default; multi-tenant ready)
  const workspace = await prisma.workspace.upsert({
    where: { id: "default" },
    update: {},
    create: {
      id: "default",
      name: company.companyName,
      slug: "default",
      accentColor: "#F45B2A",
      defaultAgentName: company.agentName,
      defaultLanguage: "hinglish",
      defaultVoiceId: "priya",
      ratePerMinuteInr: company.ratePerMinuteInr,
      ownerAlertEmail: company.ownerAlertEmail,
    },
  });

  await prisma.metaConfig.upsert({
    where: { workspaceId: workspace.id },
    update: {},
    create: {
      id: "default",
      workspaceId: workspace.id,
      webhookApiKey: company.webhookApiKey,
      autoDialEnabled: true,
    },
  });

  // Layer 2: Default fallback Project + secondary cross-sell Project
  const emeraldProject = await prisma.project.upsert({
    where: {
      workspaceId_slug: { workspaceId: workspace.id, slug: "emerald-enclave-phase-2" },
    },
    update: {},
    create: {
      workspaceId: workspace.id,
      name: "Emerald Enclave Phase 2",
      slug: "emerald-enclave-phase-2",
      isActive: true,
      isDefaultFallback: true,
      location: "Sohna Road, Gurgaon",
      reraId: "RC/REP/HARERA/GGM/2025/001",
      minPriceLakhs: 92,
      maxPriceLakhs: 145,
      priceDisplayText: "2 BHK starting 92 Lakh, 3 BHK starting 1.15 Cr",
      bhkConfigs: ["2 BHK", "3 BHK"],
      amenities:
        "RERA approved, ready to move, clubhouse, swimming pool, covered parking, 24x7 security",
      brochureUrl: company.brochureUrl,
      mapsUrl: company.mapsUrl,
    },
  });

  await prisma.project.upsert({
    where: {
      workspaceId_slug: { workspaceId: workspace.id, slug: "green-valley-plots" },
    },
    update: {},
    create: {
      workspaceId: workspace.id,
      name: "Green Valley Plots",
      slug: "green-valley-plots",
      isActive: true,
      isDefaultFallback: false,
      location: "Sector 95, Gurgaon",
      minPriceLakhs: 55,
      maxPriceLakhs: 85,
      priceDisplayText: "Residential plots starting 55 Lakh",
      bhkConfigs: ["Plot 120 sq yd", "Plot 180 sq yd"],
      amenities: "Gated township, 40ft wide roads, park facing, registry ready",
      languageOverride: "hindi",
    },
  });

  // Layer 3: Example Meta Ad Form mapping
  const sampleForm = await prisma.adFormMapping.upsert({
    where: { metaFormId: "demo_meta_form_emerald_001" },
    update: {},
    create: {
      projectId: emeraldProject.id,
      metaPageId: "demo_page_001",
      metaFormId: "demo_meta_form_emerald_001",
      campaignName: "Emerald Enclave 2BHK/3BHK Launch",
      openingHook:
        "Aapne abhi Emerald Enclave Sohna Road ke launch offer ad par enquiry ki thi.",
      autoDialEnabled: true,
      isActive: true,
    },
  });

  const existingLeadCount = await prisma.lead.count();
  if (existingLeadCount === 0) {
    const hotLead = await prisma.lead.create({
      data: {
        externalLeadId: "demo_meta_001",
        name: "Aarav Mehta",
        phone: "+919811000101",
        source: "meta_lead_ad",
        bhk: "3 BHK",
        budget: "1.2 Cr",
        purpose: "self_use",
        visitSlot: "Saturday 4:00 PM",
        status: "VISIT_BOOKED",
        score: 95,
        heat: "HOT",
        brochureSent: true,
        notes: "High intent buyer looking for immediate ready-to-move 3 BHK.",
      },
    });

    await prisma.call.create({
      data: {
        leadId: hotLead.id,
        roomName: "seed-call-001",
        direction: "OUTBOUND_SIP",
        durationSec: 118,
        billedMinutes: 2,
        summary:
          "Interested in 3 BHK for self-use under 1.2 Cr. Site visit booked for Saturday 4:00 PM. Brochure sent on WhatsApp.",
        transcript: [
          {
            role: "assistant",
            text: "Namaste Aarav ji, main Riya bol rahi hoon Skyline Properties se. Ye call quality ke liye record ki ja rahi hai. Kya aap 2 BHK, 3 BHK ya plot dekh rahe hain?",
            timestamp: new Date().toISOString(),
          },
          {
            role: "user",
            text: "Haan ji, main self-use ke liye 3 BHK dekh raha hoon, budget 1.2 Cr ke aas paas hai.",
            timestamp: new Date().toISOString(),
          },
          {
            role: "assistant",
            text: "Bilkul! Emerald Enclave mein 3 BHK 1.15 Cr se start hai. Kya Saturday 4 PM free site visit book kar doon aur brochure WhatsApp kar doon?",
            timestamp: new Date().toISOString(),
          },
          {
            role: "user",
            text: "Haan Saturday 4 PM confirm kar dijiye.",
            timestamp: new Date().toISOString(),
          },
        ],
      },
    });

    const warmLead = await prisma.lead.create({
      data: {
        externalLeadId: "demo_meta_002",
        name: "Priya Verma",
        phone: "+919811000102",
        source: "meta_lead_ad",
        bhk: "2 BHK",
        budget: "95 Lakh",
        purpose: "investment",
        status: "QUALIFIED",
        score: 65,
        heat: "WARM",
        brochureSent: true,
        notes: "Requested brochure first; wants to check rental yield before visiting.",
      },
    });

    await prisma.call.create({
      data: {
        leadId: warmLead.id,
        roomName: "seed-call-002",
        direction: "OUTBOUND_SIP",
        durationSec: 84,
        billedMinutes: 1.5,
        summary:
          "Exploring 2 BHK investment around 95 Lakh. Brochure sent on WhatsApp; follow up Monday.",
      },
    });

    await prisma.lead.create({
      data: {
        externalLeadId: "demo_web_003",
        name: "Vikram Singh",
        phone: "+919811000103",
        source: "website",
        status: "NOT_INTERESTED",
        score: 5,
        heat: "COLD",
        brochureSent: false,
        notes: "Opted out politely; looking in a different city.",
      },
    });
  }

  const existingEnquiries = await prisma.enquiry.count();
  if (existingEnquiries === 0) {
    const contact = await prisma.contact.upsert({
      where: {
        workspaceId_phoneE164: { workspaceId: workspace.id, phoneE164: "+919811000101" },
      },
      update: {},
      create: {
        workspaceId: workspace.id,
        phoneE164: "+919811000101",
        name: "Aarav Mehta",
      },
    });

    await prisma.enquiry.create({
      data: {
        workspaceId: workspace.id,
        contactId: contact.id,
        projectId: emeraldProject.id,
        adFormMappingId: sampleForm.id,
        externalLeadId: "seed_enq_001",
        source: "meta_lead_ad",
        bhk: "3 BHK",
        budget: "1.2 Cr",
        purpose: "self_use",
        visitSlot: "Saturday 4:00 PM",
        status: "VISIT_BOOKED",
        score: 95,
        heat: "HOT",
        brochureSent: true,
        notes: "Seeded 3-layer enquiry linked to Emerald Enclave launch ad form.",
      },
    });
  }

  console.log("Orbit AI seed complete:", {
    workspaceId: workspace.id,
    project: emeraldProject.name,
    adForm: sampleForm.metaFormId,
    webhookApiKey: company.webhookApiKey,
  });
}

main()
  .catch((err) => {
    console.error("Seed error:", err);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
