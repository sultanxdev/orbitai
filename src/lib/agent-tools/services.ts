import { prisma } from "@/lib/db/prisma";
import { calculateHomeLoanEmi } from "@/lib/domain/emi";
import { sendHotLeadAlertEmail } from "@/lib/email/resend";
import { buildPropertyKitUrl } from "@/lib/notifications/property-kit-token";
import { deliverPropertyKit } from "@/lib/notifications/router";
import { sendTelegramAlert } from "@/lib/notifications/telegram";
import type { ResolvedWorkspaceKeys } from "@/lib/config/runtime-config";

export interface ToolScope {
  workspaceId: string;
  projectId: string;
  projectSlug: string;
  projectName: string;
  enquiryId: string;
  contactId: string;
  contactName: string;
  contactPhone: string;
  contactEmail?: string | null;
  alertEmail?: string | null;
  alertTelegramChatId?: string | null;
  keys?: Partial<ResolvedWorkspaceKeys>;
}

/**
 * Wraps any tool call with a 2.5s hard timeout and triggers a spoken Hinglish
 * filler callback if execution exceeds 500ms so voice callers never hit dead air.
 */
export async function runToolWithGuard<T>(
  fn: () => Promise<T>,
  options: {
    timeoutMs?: number;
    fillerDelayMs?: number;
    onSlow?: () => void;
  } = {}
): Promise<T> {
  const timeoutMs = options.timeoutMs ?? 2500;
  const fillerDelayMs = options.fillerDelayMs ?? 500;

  let fillerTimer: ReturnType<typeof setTimeout> | undefined;
  let timeoutTimer: ReturnType<typeof setTimeout> | undefined;

  if (options.onSlow) {
    fillerTimer = setTimeout(() => {
      try {
        options.onSlow?.();
      } catch {
        // never fail tool because of filler
      }
    }, fillerDelayMs);
  }

  try {
    return await Promise.race([
      fn(),
      new Promise<never>((_, reject) => {
        timeoutTimer = setTimeout(
          () => reject(new Error(`Tool timed out after ${timeoutMs}ms`)),
          timeoutMs
        );
      }),
    ]);
  } finally {
    if (fillerTimer) clearTimeout(fillerTimer);
    if (timeoutTimer) clearTimeout(timeoutTimer);
  }
}

export async function searchPropertiesService(
  scope: Pick<ToolScope, "workspaceId">,
  args: { maxBudgetLakhs?: number; locationKeyword?: string; bhkKeyword?: string }
) {
  const matches = await prisma.project.findMany({
    where: {
      workspaceId: scope.workspaceId,
      isActive: true,
      ...(args.maxBudgetLakhs ? { minPriceLakhs: { lte: args.maxBudgetLakhs } } : {}),
      ...(args.locationKeyword
        ? { location: { contains: args.locationKeyword, mode: "insensitive" } }
        : {}),
    },
    orderBy: { minPriceLakhs: "asc" },
    take: 5,
    select: {
      id: true,
      name: true,
      slug: true,
      location: true,
      priceDisplayText: true,
      minPriceLakhs: true,
      maxPriceLakhs: true,
      bhkConfigs: true,
      reraId: true,
    },
  });

  const filtered = args.bhkKeyword
    ? matches.filter((p) =>
        p.bhkConfigs.some((b) =>
          b.toLowerCase().includes(args.bhkKeyword!.trim().toLowerCase())
        )
      )
    : matches;

  return { count: filtered.length, matches: filtered.slice(0, 3) };
}

export function estimateEmiService(args: {
  propertyPriceLakhs: number;
  downPaymentPercent?: number;
  annualInterestRate?: number;
  tenureYears?: number;
}) {
  return calculateHomeLoanEmi(args);
}

export async function checkSiteVisitSlotsService(
  scope: Pick<ToolScope, "projectId">,
  limit = 4
) {
  const slots = await prisma.siteVisitSlot.findMany({
    where: {
      projectId: scope.projectId,
      isActive: true,
      slotStart: { gte: new Date() },
    },
    orderBy: { slotStart: "asc" },
    take: limit,
    select: { id: true, label: true, slotStart: true, capacity: true, bookedCount: true },
  });

  const available = slots.filter((s) => s.bookedCount < s.capacity);
  return { count: available.length, slots: available };
}

export async function bookSiteVisitService(
  scope: ToolScope,
  args: { slotId?: string; preferredLabel?: string }
): Promise<{
  booked: boolean;
  label: string;
  slotId?: string;
  reason?: string;
}> {
  if (args.slotId) {
    const result = await prisma.$transaction(async (tx) => {
      const slot = await tx.siteVisitSlot.findFirst({
        where: { id: args.slotId, projectId: scope.projectId, isActive: true },
      });
      if (!slot) return { booked: false, label: "", reason: "Slot not found." };
      if (slot.bookedCount >= slot.capacity) {
        return { booked: false, label: slot.label, reason: "Slot already booked." };
      }

      const updated = await tx.siteVisitSlot.updateMany({
        where: {
          id: slot.id,
          bookedCount: { lt: slot.capacity },
        },
        data: {
          bookedCount: { increment: 1 },
          bookedByEnq: scope.enquiryId,
        },
      });
      if (updated.count === 0) {
        return { booked: false, label: slot.label, reason: "Slot taken just now." };
      }

      await tx.enquiry.update({
        where: { id: scope.enquiryId },
        data: { visitSlot: slot.label, status: "VISIT_BOOKED" },
      });

      return { booked: true, label: slot.label, slotId: slot.id };
    });

    if (result.booked) {
      const kitUrl = buildPropertyKitUrl({
        slug: scope.projectSlug,
        enquiryId: scope.enquiryId,
        projectId: scope.projectId,
      });
      await deliverPropertyKit({
        toPhone: scope.contactPhone,
        toEmail: scope.contactEmail,
        leadName: scope.contactName,
        projectName: scope.projectName,
        kitUrl,
        messageText: `Site visit confirmed for ${scope.projectName} (${result.label}). Location & brochure: ${kitUrl}`,
        keys: scope.keys,
      });
    }
    return result;
  }

  const label = args.preferredLabel?.trim() || "Preferred slot requested";
  await prisma.enquiry.update({
    where: { id: scope.enquiryId },
    data: { visitSlot: label, status: "VISIT_BOOKED" },
  });
  return { booked: true, label };
}

export async function sendPropertyKitService(
  scope: ToolScope,
  alreadySent: boolean
) {
  if (alreadySent) {
    return {
      sent: true,
      idempotent: true,
      channel: "already_sent",
      reason: "Property kit already dispatched during this enquiry.",
    };
  }

  const kitUrl = buildPropertyKitUrl({
    slug: scope.projectSlug,
    enquiryId: scope.enquiryId,
    projectId: scope.projectId,
  });

  const result = await deliverPropertyKit({
    toPhone: scope.contactPhone,
    toEmail: scope.contactEmail,
    leadName: scope.contactName,
    projectName: scope.projectName,
    kitUrl,
    keys: scope.keys,
  });

  await prisma.enquiry.update({
    where: { id: scope.enquiryId },
    data: {
      brochureSent: true,
      propertyKitSentAt: new Date(),
      deliveryChannel: result.channel,
    },
  });

  return {
    sent: result.delivered,
    channel: result.channel,
    kitUrl,
    reason: result.reason,
  };
}

export async function requestHumanCallbackService(
  scope: ToolScope,
  reason: string
) {
  const alertText = `Callback requested for ${scope.contactName} (${scope.contactPhone})\nProject: ${scope.projectName}\nReason: ${reason}`;
  await Promise.allSettled([
    sendTelegramAlert(alertText, {
      chatId: scope.alertTelegramChatId,
      botToken: scope.keys?.telegram?.primary,
    }),
    scope.alertEmail
      ? sendHotLeadAlertEmail({
          to: scope.alertEmail,
          leadName: scope.contactName,
          phone: scope.contactPhone,
          projectName: scope.projectName,
          score: 75,
          summary: `Human callback requested: ${reason}`,
          apiKey: scope.keys?.resend?.primary,
        })
      : Promise.resolve(),
  ]);
  return { escalated: true, reason };
}
