"use client";

import { authClient } from "@/lib/auth/auth-client";
import { DashboardShell } from "./DashboardShell";

export function DashboardLayoutClient({
  userEmail,
  userName,
  workspaceName,
  children,
}: {
  userEmail: string;
  userName: string;
  workspaceName?: string;
  children: React.ReactNode;
}) {
  return (
    <DashboardShell
      userEmail={userEmail}
      userName={userName}
      workspaceName={workspaceName}
      onSignOut={async () => {
        await authClient.signOut();
      }}
    >
      {children}
    </DashboardShell>
  );
}
