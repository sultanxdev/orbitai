import Link from "next/link";
import { Building2, IndianRupee, MapPin } from "lucide-react";
import { prisma } from "@/lib/db/prisma";
import { VoiceDemoClient } from "@/components/voice/VoiceDemoClient";

export const dynamic = "force-dynamic";

export default async function DemoPage() {
  let profile = null;
  try {
    profile = await prisma.companyProfile.findUnique({ where: { id: "default" } });
  } catch {
    profile = null;
  }

  const project = {
    companyName: profile?.companyName || "Skyline Properties",
    projectName: profile?.projectName || "Emerald Enclave Phase 2",
    location: profile?.location || "Sohna Road, Gurgaon",
    priceRange: profile?.priceRange || "2 BHK starting 92 Lakh, 3 BHK starting 1.15 Cr",
    brochureUrl: profile?.brochureUrl || "https://orbitai.sultanx.dev/meta/twitter-card.jpg",
    mapsUrl: profile?.mapsUrl || "https://maps.google.com/?q=Sohna+Road+Gurgaon",
  };

  return (
    <main className="mx-auto max-w-2xl px-4 py-10">
      <div className="mb-6 flex items-center justify-between">
        <span className="rounded-full border border-emerald-500/30 bg-emerald-500/10 px-3 py-1 text-xs font-semibold text-emerald-300">
          Orbit AI • Live Voice Demo
        </span>
        <Link href="/dashboard" className="text-xs font-medium text-slate-400 hover:text-white">
          Owner Dashboard →
        </Link>
      </div>

      <div className="mb-6 rounded-2xl border border-slate-800 bg-slate-900/60 p-5">
        <div className="flex items-center gap-2 text-xs text-slate-400">
          <Building2 className="h-3.5 w-3.5 text-emerald-400" />
          {project.companyName}
        </div>
        <h1 className="mt-1 text-2xl font-bold text-white">{project.projectName}</h1>
        <div className="mt-3 grid gap-2 text-sm text-slate-300 sm:grid-cols-2">
          <div className="flex items-center gap-2">
            <MapPin className="h-4 w-4 text-sky-400" /> {project.location}
          </div>
          <div className="flex items-center gap-2">
            <IndianRupee className="h-4 w-4 text-amber-400" /> {project.priceRange}
          </div>
        </div>
      </div>

      <VoiceDemoClient project={project} />
    </main>
  );
}
