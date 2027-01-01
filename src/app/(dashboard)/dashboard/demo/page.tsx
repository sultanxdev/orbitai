import { VoiceDemoClient } from "@/components/voice/VoiceDemoClient";
import { ensureDefaultWorkspace } from "@/lib/config/runtime-config";
import { prisma } from "@/lib/db/prisma";

export const dynamic = "force-dynamic";

export default async function DashboardDemoPage() {
  const workspace = await ensureDefaultWorkspace();
  const [project, legacy] = await Promise.all([
    prisma.project.findFirst({
      where: { workspaceId: workspace.id, isActive: true, isDefaultFallback: true },
    }),
    prisma.companyProfile.findUnique({ where: { id: "default" } }).catch(() => null),
  ]);

  const demoProject = {
    companyName: workspace.name || legacy?.companyName || "Skyline Properties",
    projectName: project?.name || legacy?.projectName || "Emerald Enclave Phase 2",
    location: project?.location || legacy?.location || "Sohna Road, Gurgaon",
    priceRange:
      project?.priceDisplayText ||
      legacy?.priceRange ||
      "2 BHK starting 92 Lakh, 3 BHK starting 1.15 Cr",
    brochureUrl:
      project?.brochureUrl ||
      legacy?.brochureUrl ||
      "https://orbitai.sultanx.dev/meta/twitter-card.jpg",
    mapsUrl:
      project?.mapsUrl ||
      legacy?.mapsUrl ||
      "https://maps.google.com/?q=Sohna+Road+Gurgaon",
  };

  return (
    <div className="mx-auto max-w-2xl space-y-6">
      <div>
        <h1 className="text-2xl font-semibold tracking-[-0.02em] text-white">
          Admin Live Voice Sandbox
        </h1>
        <p className="mt-1 text-sm text-slate-400">
          Private LiveKit browser test restricted to authenticated workspace owners so public visitors cannot burn API credits.
        </p>
      </div>
      <VoiceDemoClient project={demoProject} />
    </div>
  );
}
