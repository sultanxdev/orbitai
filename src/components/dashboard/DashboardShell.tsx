"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { OrbitMark } from "@/components/brand/OrbitLogo";
import {
  Building2,
  Clock,
  CreditCard,
  Inbox,
  LayoutDashboard,
  Layers,
  LogOut,
  PauseCircle,
  Phone,
  PlayCircle,
  Settings,
  Users,
} from "lucide-react";

type BadgeKey = "unmappedForms" | "newAccessRequests";

interface NavItem {
  href: string;
  label: string;
  icon: React.ComponentType<{ className?: string }>;
  badgeKey?: BadgeKey;
  badgeTone?: "amber" | "accent";
}

const PIPELINE_NAV: NavItem[] = [
  { href: "/dashboard", label: "Overview", icon: LayoutDashboard },
  { href: "/dashboard/leads", label: "Enquiries", icon: Users },
  {
    href: "/dashboard/projects",
    label: "Projects",
    icon: Layers,
    badgeKey: "unmappedForms",
    badgeTone: "amber",
  },
  {
    href: "/dashboard/requests",
    label: "Requests",
    icon: Inbox,
    badgeKey: "newAccessRequests",
    badgeTone: "accent",
  },
];

const OPERATIONS_NAV: NavItem[] = [
  { href: "/dashboard/billing", label: "Usage & Costs", icon: CreditCard },
  { href: "/dashboard/settings", label: "Settings", icon: Settings },
];

const SANDBOX_NAV: NavItem[] = [
  { href: "/dashboard/property", label: "Property Data", icon: Building2 },
  { href: "/dashboard/demo", label: "Live Voice Demo", icon: Phone },
];

function getPageLabel(pathname: string): string {
  if (pathname === "/dashboard") return "Overview";
  if (pathname.startsWith("/dashboard/leads")) return "Enquiries";
  if (pathname.startsWith("/dashboard/projects")) return "Projects & Ad Forms";
  if (pathname.startsWith("/dashboard/requests")) return "Access Requests";
  if (pathname.startsWith("/dashboard/property")) return "Property Data";
  if (pathname.startsWith("/dashboard/settings")) return "Settings";
  if (pathname.startsWith("/dashboard/billing")) return "Usage & Costs";
  if (pathname.startsWith("/dashboard/demo")) return "Live Voice Demo";
  return "Dashboard";
}

function getInitials(name: string): string {
  return (
    name
      .trim()
      .split(/\s+/)
      .slice(0, 2)
      .map((p) => p[0]?.toUpperCase() ?? "")
      .join("") || "O"
  );
}

function getIstStatus(): { open: boolean; label: string } {
  const parts = new Intl.DateTimeFormat("en-IN", {
    timeZone: "Asia/Kolkata",
    hour: "2-digit",
    minute: "2-digit",
    hour12: false,
  }).formatToParts(new Date());

  const rawHour = Number(parts.find((p) => p.type === "hour")?.value ?? "0");
  const hour = rawHour === 24 ? 0 : rawHour;
  const minute = Number(parts.find((p) => p.type === "minute")?.value ?? "0");
  const total = hour * 60 + minute;
  const open = total >= 540 && total < 1245;
  const clock = `${String(hour).padStart(2, "0")}:${String(minute).padStart(2, "0")} IST`;
  return { open, label: clock };
}

export function DashboardShell({
  userEmail,
  userName,
  workspaceName = "OrbitAI",
  onSignOut,
  children,
}: {
  userEmail: string;
  userName: string;
  workspaceName?: string;
  onSignOut: () => Promise<void>;
  children: React.ReactNode;
}) {
  const pathname = usePathname();
  const router = useRouter();
  const [ist, setIst] = useState<{ open: boolean; label: string } | null>(null);
  const [dialingPaused, setDialingPaused] = useState<boolean | null>(null);
  const [togglingDial, setTogglingDial] = useState(false);
  const [badges, setBadges] = useState<Record<BadgeKey, number>>({
    unmappedForms: 0,
    newAccessRequests: 0,
  });

  useEffect(() => {
    setIst(getIstStatus());
    const id = setInterval(() => setIst(getIstStatus()), 30_000);
    return () => clearInterval(id);
  }, []);

  const loadShellStatus = useCallback(async () => {
    try {
      const res = await fetch("/api/dashboard/system-status");
      if (!res.ok) return;
      const json = await res.json();
      setDialingPaused(Boolean(json.workspace?.isDialingPaused));
      setBadges({
        unmappedForms: Number(json.counts?.unmappedForms ?? 0),
        newAccessRequests: Number(json.counts?.newAccessRequests ?? 0),
      });
    } catch {
      // leave unknown silently
    }
  }, []);

  useEffect(() => {
    void loadShellStatus();
  }, [loadShellStatus, pathname]);

  const toggleKillSwitch = async () => {
    if (dialingPaused === null || togglingDial) return;
    setTogglingDial(true);
    try {
      const next = !dialingPaused;
      const res = await fetch("/api/workspace/dialing", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ isDialingPaused: next }),
      });
      if (res.ok) setDialingPaused(next);
    } finally {
      setTogglingDial(false);
    }
  };

  const handleLogout = async () => {
    await onSignOut();
    router.push("/login");
    router.refresh();
  };

  const renderNavLink = (item: NavItem) => {
    const active =
      item.href === "/dashboard"
        ? pathname === "/dashboard"
        : pathname.startsWith(item.href);
    const badgeCount = item.badgeKey ? badges[item.badgeKey] : 0;

    return (
      <Link
        key={item.href}
        href={item.href}
        className={`group flex shrink-0 items-center justify-between gap-2 rounded-xl border px-3 py-2 text-[13px] font-medium transition ${
          active
            ? "accent-border accent-bg-soft text-white"
            : "border-transparent text-slate-400 hover:bg-white/[0.04] hover:text-slate-100"
        }`}
      >
        <span className="flex items-center gap-2.5">
          <item.icon
            className={`h-4 w-4 ${active ? "accent-text" : "text-slate-500 group-hover:text-slate-300"}`}
          />
          {item.label}
        </span>
        {badgeCount > 0 && (
          <span
            className={`inline-flex min-w-[18px] items-center justify-center rounded-full px-1.5 py-0.5 font-mono text-[10px] font-semibold tabular-nums ${
              item.badgeTone === "amber"
                ? "border border-amber-500/35 bg-amber-500/15 text-amber-300"
                : "accent-border accent-bg-soft accent-text border"
            }`}
          >
            {badgeCount}
          </span>
        )}
      </Link>
    );
  };

  return (
    <div className="flex min-h-screen flex-col bg-[#06090f] text-slate-100 md:flex-row">
      {/* Sidebar */}
      <aside className="flex w-full shrink-0 flex-col border-b border-white/[0.06] bg-[#080d16] md:sticky md:top-0 md:h-screen md:w-64 md:border-b-0 md:border-r">
        <div className="flex h-16 items-center justify-between border-b border-white/[0.06] px-5">
          <Link href="/" className="flex min-w-0 items-center gap-2.5">
            <OrbitMark className="h-8 w-8 shrink-0 rounded-[9px]" bordered />
            <div className="min-w-0">
              <div className="truncate font-display text-sm font-bold tracking-[-0.02em] text-white">
                {workspaceName}
              </div>
              <div className="font-mono text-[10px] uppercase tracking-wider text-slate-500">
                Console
              </div>
            </div>
          </Link>
          <button
            type="button"
            onClick={() => void handleLogout()}
            aria-label="Sign out"
            className="rounded-lg border border-white/[0.08] p-2 text-slate-400 hover:bg-white/[0.05] hover:text-white md:hidden"
          >
            <LogOut className="h-4 w-4" />
          </button>
        </div>

        <nav className="flex gap-1 overflow-x-auto p-3 md:flex-1 md:flex-col md:overflow-visible md:p-3.5">
          <div className="mb-1.5 hidden px-2.5 text-[10px] font-semibold uppercase tracking-[0.14em] text-slate-500 md:block">
            Pipeline
          </div>
          {PIPELINE_NAV.map(renderNavLink)}

          <div className="mb-1.5 mt-4 hidden px-2.5 text-[10px] font-semibold uppercase tracking-[0.14em] text-slate-500 md:block">
            Operations
          </div>
          {OPERATIONS_NAV.map(renderNavLink)}

          <div className="mb-1.5 mt-4 hidden px-2.5 text-[10px] font-semibold uppercase tracking-[0.14em] text-slate-500 md:block">
            Legacy &amp; Sandbox
          </div>
          {SANDBOX_NAV.map(renderNavLink)}
        </nav>

        <div className="hidden border-t border-white/[0.06] p-4 md:block">
          <div className="flex items-center gap-2.5">
            <span className="accent-border accent-bg-soft accent-text inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-full border text-xs font-semibold">
              {getInitials(userName)}
            </span>
            <div className="min-w-0">
              <div className="truncate text-xs font-semibold text-white">{userName}</div>
              <div className="truncate text-[11px] text-slate-500">{userEmail}</div>
            </div>
          </div>
          <button
            type="button"
            onClick={() => void handleLogout()}
            className="mt-3.5 flex w-full items-center justify-center gap-2 rounded-xl border border-white/[0.08] bg-white/[0.02] px-3 py-2 text-xs font-medium text-slate-300 transition hover:bg-white/[0.06] hover:text-white"
          >
            <LogOut className="h-3.5 w-3.5" />
            Sign out
          </button>
        </div>
      </aside>

      {/* Main Content Area */}
      <div className="flex min-w-0 flex-1 flex-col">
        {/* Sticky Top Header */}
        <header className="sticky top-0 z-20 flex h-16 items-center justify-between gap-3 border-b border-white/[0.06] bg-[#06090f]/80 px-4 backdrop-blur-xl sm:px-8">
          <div className="flex min-w-0 items-center gap-2 text-sm">
            <span className="hidden truncate text-slate-500 sm:inline">{workspaceName}</span>
            <span className="hidden text-slate-600 sm:inline">/</span>
            <span className="truncate font-semibold text-white">{getPageLabel(pathname)}</span>
          </div>

          <div className="flex items-center gap-2.5">
            {dialingPaused !== null && (
              <button
                type="button"
                disabled={togglingDial}
                onClick={() => void toggleKillSwitch()}
                className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-[11px] font-semibold transition disabled:opacity-60 ${
                  dialingPaused
                    ? "border-rose-500/35 bg-rose-500/15 text-rose-200 hover:bg-rose-500/25"
                    : "border-emerald-500/25 bg-emerald-500/10 text-emerald-300 hover:bg-emerald-500/20"
                }`}
              >
                {dialingPaused ? (
                  <>
                    <PlayCircle className="h-3.5 w-3.5" />
                    <span className="hidden sm:inline">Dialing Paused · Resume</span>
                    <span className="sm:hidden">Paused</span>
                  </>
                ) : (
                  <>
                    <PauseCircle className="h-3.5 w-3.5" />
                    <span className="hidden sm:inline">Dialing Active</span>
                    <span className="sm:hidden">Active</span>
                  </>
                )}
              </button>
            )}
            {ist && (
              <span
                className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-[11px] font-medium tabular-nums ${
                  ist.open
                    ? "border-emerald-500/25 bg-emerald-500/10 text-emerald-300"
                    : "border-amber-500/25 bg-amber-500/10 text-amber-300"
                }`}
              >
                <Clock className="h-3 w-3" />
                <span className="hidden sm:inline">
                  {ist.open ? "Calling open" : "After hours · queuing"} ·
                </span>{" "}
                {ist.label}
              </span>
            )}
            <Link
              href="/dashboard/demo"
              className="hidden items-center gap-1.5 rounded-lg border border-white/[0.1] bg-white/[0.03] px-3 py-1.5 text-xs font-medium text-slate-200 transition hover:border-white/[0.2] hover:bg-white/[0.06] sm:inline-flex"
            >
              <Phone className="accent-text h-3.5 w-3.5" />
              Test Demo
            </Link>
          </div>
        </header>

        {dialingPaused && (
          <div className="border-b border-rose-500/30 bg-rose-950/50 px-4 py-2 text-center text-xs text-rose-100 sm:px-8">
            Global outbound kill switch is <strong>PAUSED</strong>. Incoming leads are still saved safely, but no outbound SIP calls will be placed until resumed.
          </div>
        )}

        <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-7 sm:px-8">{children}</main>
      </div>
    </div>
  );
}
