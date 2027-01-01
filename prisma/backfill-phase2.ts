import "dotenv/config";
import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

function slugify(input: string): string {
  return (
    input
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-+|-+$/g, "")
      .slice(0, 64) || "default-project"
  );
}

/**
 * Idempotent Phase 2 backfill script:
 * Moves legacy CompanyProfile data into default Workspace, MetaConfig, and fallback Project.
 * Safe to run repeatedly.
 */
async function main() {
  const legacy = await prisma.companyProfile.findUnique({ where: { id: "default" } });
  if (!legacy) {
    console.log("No legacy CompanyProfile found; nothing to backfill.");
    return;
  }

  const workspace = await prisma.workspace.upsert({
    where: { id: "default" },
    update: {},
    create: {
      id: "default",
      name: legacy.companyName,
      slug: "default",
      accentColor: "#F45B2A",
      defaultAgentName: legacy.agentName || "Riya",
      defaultLanguage: "hinglish",
      defaultVoiceId: "priya",
      ownerAlertEmail: legacy.ownerAlertEmail,
      ratePerMinuteInr: legacy.ratePerMinuteInr,
      configVersion: 1,
    },
  });

  await prisma.metaConfig.upsert({
    where: { workspaceId: workspace.id },
    update: {},
    create: {
      id: "default",
      workspaceId: workspace.id,
      webhookApiKey: legacy.webhookApiKey,
      autoDialEnabled: true,
    },
  });

  const bhkConfigs = legacy.configurations
    .split(",")
    .map((c) => c.trim())
    .filter(Boolean);

  const projectSlug = slugify(legacy.projectName);
  const project = await prisma.project.upsert({
    where: {
      workspaceId_slug: { workspaceId: workspace.id, slug: projectSlug },
    },
    update: {},
    create: {
      workspaceId: workspace.id,
      name: legacy.projectName,
      slug: projectSlug,
      isActive: true,
      isDefaultFallback: true,
      location: legacy.location,
      priceDisplayText: legacy.priceRange,
      bhkConfigs: bhkConfigs.length > 0 ? bhkConfigs : ["2 BHK", "3 BHK"],
      amenities: legacy.amenities,
      brochureUrl: legacy.brochureUrl,
      mapsUrl: legacy.mapsUrl,
    },
  });

  if (legacy.sipTrunkId) {
    await prisma.providerCredential.upsert({
      where: {
        workspaceId_role_slot: {
          workspaceId: workspace.id,
          role: "STT",
          slot: "PRIMARY",
        },
      },
      update: {
        extraConfigJson: { sipTrunkId: legacy.sipTrunkId },
      },
      create: {
        workspaceId: workspace.id,
        role: "STT",
        slot: "PRIMARY",
        provider: "sarvam",
        model: "saaras:v3",
        extraConfigJson: { sipTrunkId: legacy.sipTrunkId },
        isActive: true,
      },
    });
  }

  // Optional idempotent Lead -> Contact + Enquiry backfill
  const legacyLeads = await prisma.lead.findMany({ take: 500 });
  let migratedLeads = 0;
  for (const lead of legacyLeads) {
    const contact = await prisma.contact.upsert({
      where: {
        workspaceId_phoneE164: { workspaceId: workspace.id, phoneE164: lead.phone },
      },
      update: {
        name: lead.name,
        optedOut: lead.status === "NOT_INTERESTED" ? true : undefined,
      },
      create: {
        workspaceId: workspace.id,
        phoneE164: lead.phone,
        name: lead.name,
        optedOut: lead.status === "NOT_INTERESTED",
        consentSource: lead.source,
        consentCapturedAt: lead.createdAt,
      },
    });

    const extId = lead.externalLeadId ? `legacy_${lead.externalLeadId}` : `legacy_${lead.id}`;
    const existingEnq = await prisma.enquiry.findUnique({ where: { externalLeadId: extId } });
    if (!existingEnq) {
      await prisma.enquiry.create({
        data: {
          workspaceId: workspace.id,
          contactId: contact.id,
          projectId: project.id,
          externalLeadId: extId,
          source: lead.source,
          bhk: lead.bhk,
          budget: lead.budget,
          purpose: lead.purpose,
          visitSlot: lead.visitSlot,
          status: lead.status,
          score: lead.score,
          tier: lead.heat,
          heat: lead.heat,
          brochureSent: lead.brochureSent,
          notes: lead.notes,
          createdAt: lead.createdAt,
        },
      });
      migratedLeads += 1;
    }
  }

  console.log("Phase 2 backfill complete:", {
    workspaceId: workspace.id,
    projectId: project.id,
    projectSlug: project.slug,
    migratedLeads,
  });
}

main()
  .catch((err) => {
    console.error("Phase 2 backfill failed:", err);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
