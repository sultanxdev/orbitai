import { notFound } from "next/navigation";
import { FileDown, MapPin, Phone, ShieldCheck } from "lucide-react";
import { OrbitLogo } from "@/components/brand/OrbitLogo";
import { EmiEstimator } from "@/components/property-kit/EmiEstimator";
import { loadWorkspaceKeys } from "@/lib/config/runtime-config";
import { prisma } from "@/lib/db/prisma";
import { scoreLead } from "@/lib/domain/lead-scoring";
import { verifyPropertyKitToken } from "@/lib/notifications/property-kit-token";
import { sendTelegramAlert } from "@/lib/notifications/telegram";

export const dynamic = "force-dynamic";

export default async function PropertyKitPage({
  params,
  searchParams,
}: {
  params: Promise<{ slug: string }>;
  searchParams: Promise<{ t?: string }>;
}) {
  const { slug } = await params;
  const { t } = await searchParams;

  const project = await prisma.project.findFirst({
    where: { slug, isActive: true },
    include: { workspace: true },
  });

  if (!project) {
    notFound();
  }

  // Track brochure open & bump lead score on verified signed token
  const tokenPayload = verifyPropertyKitToken(t);
  let viewerName: string | null = null;
  if (tokenPayload && tokenPayload.projectId === project.id) {
    try {
      const enquiry = await prisma.enquiry.findUnique({
        where: { id: tokenPayload.enquiryId },
        include: { contact: true },
      });

      if (enquiry) {
        viewerName = enquiry.contact.name;
        const isFirstOpen = !enquiry.brochureOpenedAt;
        if (isFirstOpen) {
          const bumped = scoreLead({
            status: enquiry.status,
            bhk: enquiry.bhk,
            budget: enquiry.budget,
            purpose: enquiry.purpose,
            visitSlot: enquiry.visitSlot,
            brochureSent: true,
          });
          const nextScore = Math.min(100, Math.max(enquiry.score + 8, bumped.score));
          const nextTier =
            nextScore >= 75 ? "HOT" : nextScore >= 40 ? "WARM" : "COLD";

          await prisma.enquiry.update({
            where: { id: enquiry.id },
            data: {
              brochureOpenedAt: new Date(),
              brochureSent: true,
              score: nextScore,
              tier: nextTier,
              heat: nextTier,
            },
          });

          const keys = await loadWorkspaceKeys(project.workspaceId);
          await sendTelegramAlert(
            `Digital Property Kit OPENED!\nProject: ${project.name}\nBuyer: ${enquiry.contact.name || "Buyer"} (${enquiry.contact.phoneE164})\nScore bumped: ${enquiry.score} -> ${nextScore} (${nextTier})`,
            {
              chatId: project.salesRepTelegramId || project.workspace.ownerTelegramChatId,
              botToken: keys.telegram.primary,
            }
          );
        }
      }
    } catch {
      // Never block buyer view on tracking failure
    }
  }

  const priceSummary =
    project.priceDisplayText ||
    (project.minPriceLakhs && project.maxPriceLakhs
      ? `₹${project.minPriceLakhs} Lakh – ₹${project.maxPriceLakhs} Lakh`
      : project.minPriceLakhs
        ? `Starting ₹${project.minPriceLakhs} Lakh`
        : "Price on request");

  return (
    <div className="min-h-screen bg-[#F7F6F2] text-[#202310]">
      <header className="mx-auto flex max-w-3xl items-center justify-between px-5 py-6">
        <OrbitLogo surface="light" size="sm" />
        <span className="font-mono text-[10px] uppercase tracking-wider text-[#73756D]">
          Digital Property Kit
        </span>
      </header>

      <main className="mx-auto max-w-3xl space-y-6 px-5 pb-20">
        <section className="rounded-3xl border border-[#E5E3DB] bg-white p-7 shadow-[0_20px_50px_-30px_rgba(32,35,16,0.18)] sm:p-9">
          {viewerName && (
            <p className="font-mono text-[11px] uppercase tracking-wider text-[#F45B2A]">
              Prepared for {viewerName}
            </p>
          )}
          <h1 className="mt-1 font-display text-3xl font-extrabold tracking-[-0.03em] text-[#202310] sm:text-4xl">
            {project.name}
          </h1>
          <p className="mt-1.5 flex items-center gap-1.5 text-sm text-[#73756D]">
            <MapPin className="h-4 w-4 text-[#F45B2A]" />
            {project.location}
          </p>

          <div className="mt-6 grid gap-3 sm:grid-cols-3">
            <div className="rounded-xl bg-[#F7F6F2] p-4">
              <div className="font-mono text-[10px] uppercase tracking-wider text-[#73756D]">
                Pricing
              </div>
              <div className="mt-1 font-display text-base font-bold text-[#202310]">
                {priceSummary}
              </div>
            </div>
            <div className="rounded-xl bg-[#F7F6F2] p-4">
              <div className="font-mono text-[10px] uppercase tracking-wider text-[#73756D]">
                Configurations
              </div>
              <div className="mt-1 text-sm font-semibold text-[#202310]">
                {project.bhkConfigs.join(", ") || "Available on request"}
              </div>
            </div>
            <div className="rounded-xl bg-[#F7F6F2] p-4">
              <div className="font-mono text-[10px] uppercase tracking-wider text-[#73756D]">
                RERA Status
              </div>
              <div className="mt-1 flex items-center gap-1 text-xs font-semibold text-[#202310]">
                <ShieldCheck className="h-3.5 w-3.5 text-[#F45B2A]" />
                {project.reraId || "Verified with sales desk"}
              </div>
            </div>
          </div>

          {project.amenities && (
            <div className="mt-5 rounded-xl border border-[#E5E3DB] bg-[#FAF9F5] p-4 text-sm leading-relaxed text-[#202310]/85">
              <strong className="text-xs uppercase tracking-wider text-[#73756D]">
                Highlights &amp; Amenities:
              </strong>{" "}
              {project.amenities}
            </div>
          )}

          <div className="mt-6 flex flex-wrap gap-3">
            {project.brochureUrl && (
              <a
                href={project.brochureUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 rounded-full bg-[#F45B2A] px-6 py-3 text-sm font-semibold text-white transition hover:bg-[#e04c1d]"
              >
                <FileDown className="h-4 w-4" />
                Download Brochure PDF
              </a>
            )}
            {project.mapsUrl && (
              <a
                href={project.mapsUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 rounded-full border border-[#E5E3DB] bg-[#F7F6F2] px-6 py-3 text-sm font-semibold text-[#202310] transition hover:border-[#202310]/30"
              >
                <MapPin className="h-4 w-4 text-[#F45B2A]" />
                Open Google Maps
              </a>
            )}
            {project.salesRepEmail && (
              <a
                href={`mailto:${project.salesRepEmail}?subject=${encodeURIComponent(`Enquiry: ${project.name}`)}`}
                className="inline-flex items-center gap-2 rounded-full bg-[#202310] px-6 py-3 text-sm font-semibold text-white transition hover:bg-[#313519]"
              >
                <Phone className="h-4 w-4" />
                Call / Contact Sales
              </a>
            )}
          </div>
        </section>

        <EmiEstimator defaultPriceLakhs={project.minPriceLakhs ?? 100} />
      </main>
    </div>
  );
}
