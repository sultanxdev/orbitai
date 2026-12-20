"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  Building2,
  CreditCard,
  LayoutDashboard,
  LogOut,
  Phone,
  Users,
} from "lucide-react";

const NAV_ITEMS = [
  { href: "/dashboard", label: "Overview", icon: LayoutDashboard },
  { href: "/dashboard/leads", label: "Leads & Calls", icon: Users },
  { href: "/dashboard/property", label: "Property Data", icon: Building2 },
  { href: "/dashboard/billing", label: "Usage & Billing", icon: CreditCard },
  { href: "/demo", label: "Live Voice Demo", icon: Phone },
];

export function DashboardShell({
  userEmail,
  userName,
  onSignOut,
  children,
}: {
  userEmail: string;
  userName: string;
  onSignOut: () => Promise<void>;
  children: React.ReactNode;
}) {
  const pathname = usePathname();
  const router = useRouter();

  const handleLogout = async () => {
    await onSignOut();
    router.push("/login");
    router.refresh();
  };

  return (
    <div className="flex min-h-screen flex-col bg-[#070b14] text-slate-100 md:flex-row">
      <aside className="flex w-full shrink-0 flex-col border-b border-slate-800 bg-[#0b1120] md:w-60 md:border-b-0 md:border-r">
        <div className="flex items-center gap-2.5 border-b border-slate-800 px-5 py-4">
          <span className="inline-flex h-8 w-8 items-center justify-center rounded-lg bg-emerald-500/20 text-emerald-400">
            <Phone className="h-4 w-4" />
          </span>
          <div>
            <div className="text-sm font-bold text-white">Orbit AI</div>
            <div className="text-[11px] text-slate-400">Owner Console</div>
          </div>
        </div>

        <nav className="flex gap-1 overflow-x-auto p-3 md:flex-1 md:flex-col md:overflow-visible">
          {NAV_ITEMS.map((item) => {
            const active =
              item.href === "/dashboard"
                ? pathname === "/dashboard"
                : pathname.startsWith(item.href);
            return (
              <Link
                key={item.href}
                href={item.href}
                className={`flex shrink-0 items-center gap-2.5 rounded-xl px-3 py-2 text-sm font-medium transition ${
                  active
                    ? "bg-emerald-500/15 text-emerald-300"
                    : "text-slate-400 hover:bg-slate-800/70 hover:text-white"
                }`}
              >
                <item.icon className="h-4 w-4" />
                {item.label}
              </Link>
            );
          })}
        </nav>

        <div className="hidden border-t border-slate-800 p-4 md:block">
          <div className="truncate text-xs font-semibold text-white">{userName}</div>
          <div className="truncate text-[11px] text-slate-400">{userEmail}</div>
          <button
            type="button"
            onClick={() => void handleLogout()}
            className="mt-3 flex w-full items-center justify-center gap-2 rounded-lg border border-slate-700 bg-slate-900 px-3 py-1.5 text-xs font-medium text-slate-200 hover:bg-slate-800"
          >
            <LogOut className="h-3.5 w-3.5" />
            Sign Out
          </button>
        </div>
      </aside>

      <div className="flex-1 overflow-x-hidden">
        <div className="mx-auto max-w-6xl px-4 py-7 sm:px-8">{children}</div>
      </div>
    </div>
  );
}
