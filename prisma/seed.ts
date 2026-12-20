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

  console.log("Orbit AI seed complete:", {
    companyName: company.companyName,
    projectName: company.projectName,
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
