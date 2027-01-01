import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { getServerSession } from "@/lib/auth/session";
import { DashboardLayoutClient } from "@/components/dashboard/DashboardLayoutClient";
import { ensureDefaultWorkspace } from "@/lib/config/runtime-config";

export const metadata: Metadata = {
  title: "Owner Dashboard — Orbit AI",
  robots: { index: false, follow: false },
};

export const dynamic = "force-dynamic";

export default async function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const session = await getServerSession();
  if (!session) {
    redirect("/login");
  }

  const workspace = await ensureDefaultWorkspace().catch(() => null);
  const accentColor = workspace?.accentColor || "#F45B2A";
  const workspaceName = workspace?.name || "OrbitAI";

  return (
    <div data-orbit-shell style={{ "--orbit-accent": accentColor } as React.CSSProperties}>
      <DashboardLayoutClient
        userEmail={session.user.email}
        userName={session.user.name || "Owner"}
        workspaceName={workspaceName}
      >
        {children}
      </DashboardLayoutClient>
    </div>
  );
}
