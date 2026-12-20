"use client";

import { authClient } from "@/lib/auth/auth-client";
import { DashboardShell } from "./DashboardShell";

export function DashboardLayoutClient({
  userEmail,
  userName,
  children,
}: {
  userEmail: string;
  userName: string;
  children: React.ReactNode;
}) {
  return (
    <DashboardShell
      userEmail={userEmail}
      userName={userName}
      onSignOut={async () => {
        await authClient.signOut();
      }}
    >
      {children}
    </DashboardShell>
  );
}
