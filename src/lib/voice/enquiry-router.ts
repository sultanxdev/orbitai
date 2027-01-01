import { Prisma } from "@prisma/client";
import {
  DEFAULT_WORKSPACE_ID,
  ensureDefaultWorkspace,
  loadWorkspaceKeys,
} from "@/lib/config/runtime-config";
import { prisma } from "@/lib/db/prisma";
import {
  getNextIstWindowStart,
  isLeadWithinSevenDays,
  isWithinIstCallingWindow,
} from "@/lib/domain/time-guard";
import { sendTelegramAlert } from "@/lib/notifications/telegram";
import { dispatchEnquirySipCall } from "@/lib/voice/livekit";

const COOLDOWN_MS = 15 * 60 * 1000;

export async function routeAndProcessEnquiry(params: {
  workspaceId?: string;
  metaFormId?: string;
  metaPageId?: string;
  metaLeadgenId?: string;
  externalLeadId?: string;
  name: string;
  phoneE164: string;
  email?: string;
  bhk?: string;
  budget?: string;
  source: string;
  enquiryCreatedAt?: Date;
  triggerCall: boolean;
  samplePayload?: unknown;
}): Promise<{
  deduplicated?: boolean;
  enquiryId: string;
  contactId: string;
  projectId: string;
  usedFallbackProject: boolean;
  dialed: boolean;
  queued: boolean;
  roomName?: string;
  reason: string;
}> {
  const workspaceId = params.workspaceId ?? DEFAULT_WORKSPACE_ID;
  const workspace = await ensureDefaultWorkspace();
  const keys = await loadWorkspaceKeys(workspaceId);

  // Deduplicate on metaLeadgenId or externalLeadId first
  if (params.metaLeadgenId) {
    const existing = await prisma.enquiry.findUnique({
      where: { metaLeadgenId: params.metaLeadgenId },
    });
    if (existing) {
      return {
        deduplicated: true,
        enquiryId: existing.id,
        contactId: existing.contactId,
        projectId: existing.projectId,
        usedFallbackProject: false,
        dialed: false,
        queued: false,
        reason: "Duplicate Meta leadgen_id ignored.",
      };
    }
  }

  // Resolve AdFormMapping -> Project (with isDefaultFallback safety net)
  let adForm = params.metaFormId
    ? await prisma.adFormMapping.findUnique({
        where: { metaFormId: params.metaFormId },
        include: { project: true },
      })
    : null;

  let project = adForm?.project ?? null;
  let usedFallbackProject = false;

  if (!project) {
    project =
      (await prisma.project.findFirst({
        where: { workspaceId, isActive: true, isDefaultFallback: true },
      })) ??
      (await prisma.project.findFirst({
        where: { workspaceId, isActive: true },
        orderBy: { createdAt: "asc" },
      }));

    if (!project) {
      project = await prisma.project.create({
        data: {
          workspaceId,
          name: "General Enquiry",
          slug: "general-enquiry",
          isActive: true,
          isDefaultFallback: true,
          location: "India",
          bhkConfigs: ["2 BHK", "3 BHK", "Plot"],
        },
      });
    }

    if (params.metaFormId && params.metaFormId !== "unknown_form") {
      usedFallbackProject = true;
      await prisma.unmappedAdForm.upsert({
        where: { metaFormId: params.metaFormId },
        update: {
          hitCount: { increment: 1 },
          lastSeenAt: new Date(),
          resolved: false,
          sampleLeadgenId: params.metaLeadgenId ?? undefined,
          samplePayload:
            params.samplePayload !== undefined
              ? (params.samplePayload as Prisma.InputJsonValue)
              : undefined,
        },
        create: {
          workspaceId,
          metaPageId: params.metaPageId || "unknown_page",
          metaFormId: params.metaFormId,
          sampleLeadgenId: params.metaLeadgenId ?? null,
          samplePayload:
            params.samplePayload !== undefined
              ? (params.samplePayload as Prisma.InputJsonValue)
              : Prisma.JsonNull,
        },
      });

      await sendTelegramAlert(
        `Unmapped Meta Form ID ${params.metaFormId} received (page ${params.metaPageId || "unknown"}). Routed safely to "${project.name}". Map it in Dashboard → Projects.`,
        {
          botToken: keys.telegram.primary,
          chatId: workspace.ownerTelegramChatId,
        }
      );
    }
  }

  // Upsert Contact (person-level opt-out + consent audit + anti-double-dial cooldown)
  const contact = await prisma.contact.upsert({
    where: {
      workspaceId_phoneE164: { workspaceId, phoneE164: params.phoneE164 },
    },
    update: {
      name: params.name || undefined,
      email: params.email || undefined,
    },
    create: {
      workspaceId,
      phoneE164: params.phoneE164,
      name: params.name,
      email: params.email ?? null,
      consentSource: params.source,
      metaFormId: params.metaFormId ?? null,
      consentCapturedAt: params.enquiryCreatedAt ?? new Date(),
    },
  });

  const enquiry = await prisma.enquiry.create({
    data: {
      workspaceId,
      contactId: contact.id,
      projectId: project.id,
      adFormMappingId: adForm?.id ?? null,
      metaLeadgenId: params.metaLeadgenId ?? null,
      externalLeadId: params.externalLeadId ?? null,
      source: params.source,
      bhk: params.bhk ?? null,
      budget: params.budget ?? null,
      score: 10,
      heat: "COLD",
      status: "NEW",
    },
  });

  const allowDial =
    params.triggerCall && (adForm ? adForm.autoDialEnabled && adForm.isActive : true);

  if (!allowDial) {
    return {
      enquiryId: enquiry.id,
      contactId: contact.id,
      projectId: project.id,
      usedFallbackProject,
      dialed: false,
      queued: false,
      reason: "Enquiry saved; auto-dial disabled for this form/payload.",
    };
  }

  if (workspace.isDialingPaused) {
    return {
      enquiryId: enquiry.id,
      contactId: contact.id,
      projectId: project.id,
      usedFallbackProject,
      dialed: false,
      queued: false,
      reason: "Enquiry saved; global workspace dialing kill switch is paused.",
    };
  }

  if (contact.optedOut) {
    return {
      enquiryId: enquiry.id,
      contactId: contact.id,
      projectId: project.id,
      usedFallbackProject,
      dialed: false,
      queued: false,
      reason: "Enquiry saved; contact previously opted out.",
    };
  }

  const enquiryDate = params.enquiryCreatedAt ?? new Date();
  if (!isLeadWithinSevenDays(enquiryDate)) {
    return {
      enquiryId: enquiry.id,
      contactId: contact.id,
      projectId: project.id,
      usedFallbackProject,
      dialed: false,
      queued: false,
      reason: "Enquiry saved; TRAI 7-day enquiry age limit exceeded.",
    };
  }

  const sipTrunkId =
    (typeof keys.livekit.extraConfig?.sipTrunkId === "string" &&
      keys.livekit.extraConfig.sipTrunkId.trim()) ||
    (
      await prisma.companyProfile
        .findUnique({ where: { id: "default" }, select: { sipTrunkId: true } })
        .catch(() => null)
    )?.sipTrunkId ||
    null;

  if (!sipTrunkId) {
    return {
      enquiryId: enquiry.id,
      contactId: contact.id,
      projectId: project.id,
      usedFallbackProject,
      dialed: false,
      queued: false,
      reason: "Enquiry saved; configure LiveKit SIP Trunk ID in Settings.",
    };
  }

  if (!isWithinIstCallingWindow()) {
    const scheduledFor = getNextIstWindowStart();
    await prisma.scheduledCall.create({
      data: {
        enquiryId: enquiry.id,
        reason: "AFTER_HOURS",
        status: "PENDING",
        scheduledFor,
      },
    });
    return {
      enquiryId: enquiry.id,
      contactId: contact.id,
      projectId: project.id,
      usedFallbackProject,
      dialed: false,
      queued: true,
      reason: "Enquiry saved and queued for next 09:00 IST window.",
    };
  }

  // Enforce workspace daily call cap & active concurrent call cap
  const startOfDayIst = new Date(
    Date.now() - ((Date.now() + 5.5 * 3600_000) % 86_400_000)
  );
  const [callsToday, activeRecentCalls] = await Promise.all([
    prisma.call.count({
      where: {
        direction: "OUTBOUND_SIP",
        createdAt: { gte: startOfDayIst },
      },
    }),
    prisma.contact.count({
      where: {
        workspaceId,
        lastDialedAt: { gte: new Date(Date.now() - 3 * 60_000) },
      },
    }),
  ]);

  if (callsToday >= workspace.maxDailyCalls) {
    await prisma.scheduledCall.create({
      data: {
        enquiryId: enquiry.id,
        reason: "AFTER_HOURS",
        status: "PENDING",
        scheduledFor: getNextIstWindowStart(new Date(Date.now() + 12 * 3600_000)),
        lastError: `Daily call cap (${workspace.maxDailyCalls}) reached.`,
      },
    });
    return {
      enquiryId: enquiry.id,
      contactId: contact.id,
      projectId: project.id,
      usedFallbackProject,
      dialed: false,
      queued: true,
      reason: `Daily call cap (${workspace.maxDailyCalls}) reached; queued for next window.`,
    };
  }

  if (activeRecentCalls >= workspace.maxConcurrentCalls) {
    await prisma.scheduledCall.create({
      data: {
        enquiryId: enquiry.id,
        reason: "BUSY",
        status: "PENDING",
        scheduledFor: new Date(Date.now() + 2 * 60_000),
        lastError: `Concurrent call cap (${workspace.maxConcurrentCalls}) reached.`,
      },
    });
    return {
      enquiryId: enquiry.id,
      contactId: contact.id,
      projectId: project.id,
      usedFallbackProject,
      dialed: false,
      queued: true,
      reason: `Concurrent call cap (${workspace.maxConcurrentCalls}) active; queued for retry.`,
    };
  }

  // Atomic 15-minute anti-double-dial cooldown
  const cooldownCutoff = new Date(Date.now() - COOLDOWN_MS);
  const claimed = await prisma.contact.updateMany({
    where: {
      id: contact.id,
      optedOut: false,
      OR: [{ lastDialedAt: null }, { lastDialedAt: { lt: cooldownCutoff } }],
    },
    data: { lastDialedAt: new Date() },
  });

  if (claimed.count === 0) {
    return {
      enquiryId: enquiry.id,
      contactId: contact.id,
      projectId: project.id,
      usedFallbackProject,
      dialed: false,
      queued: false,
      reason: "Enquiry saved; contact was dialed within the last 15 minutes (cooldown).",
    };
  }

  const result = await dispatchEnquirySipCall({
    sipTrunkId,
    phone: params.phoneE164,
    callerName: params.name,
    metadata: {
      workspaceId,
      projectId: project.id,
      adFormMappingId: adForm?.id ?? null,
      enquiryId: enquiry.id,
      contactId: contact.id,
      configVersion: workspace.configVersion,
      mode: "sip",
    },
  });

  return {
    enquiryId: enquiry.id,
    contactId: contact.id,
    projectId: project.id,
    usedFallbackProject,
    dialed: true,
    queued: false,
    roomName: result.roomName,
    reason: "Outbound SIP call dispatched immediately.",
  };
}
