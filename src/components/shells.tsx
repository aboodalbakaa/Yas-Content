"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { cn } from "@/utils/cn";

const tabs = [
  { href: "/app", label: "Home" },
  { href: "/app/campaigns", label: "Campaigns" },
  { href: "/app/studio", label: "Studio" },
  { href: "/app/earnings", label: "Earnings" },
  { href: "/app/profile", label: "Profile" },
];

export function InfluencerShell({ name, children }: { name: string; children: React.ReactNode }) {
  const path = usePathname();
  return (
    <div className="min-h-screen pb-24" style={{ paddingTop: "var(--safe-top)" }}>
      <header className="no-print sticky top-0 z-20 flex items-center justify-between border-b border-white/10 bg-[#0c0c0c]/90 px-4 py-3 backdrop-blur">
        <Link href="/app" className="text-sm font-semibold tracking-wide">YAS</Link>
        <span className="max-w-[50%] truncate text-sm text-white/70">{name}</span>
      </header>
      <main className="mx-auto w-full max-w-3xl px-4 py-5">{children}</main>
      <nav className="no-print fixed inset-x-0 bottom-0 z-20 border-t border-white/10 bg-[#101012]/95 backdrop-blur" style={{ paddingBottom: "var(--safe-bottom)" }}>
        <ul className="mx-auto grid max-w-3xl grid-cols-5">
          {tabs.map((tab) => {
            const active = tab.href === "/app" ? path === "/app" : path.startsWith(tab.href);
            return (
              <li key={tab.href}>
                <Link href={tab.href} className={cn("flex min-h-14 items-center justify-center text-xs font-medium", active ? "text-[#3898ec]" : "text-white/55")}>
                  {tab.label}
                </Link>
              </li>
            );
          })}
        </ul>
      </nav>
    </div>
  );
}

const adminLinks = [
  ["/admin", "Overview"],
  ["/admin/brands", "Brands"],
  ["/admin/campaigns", "Campaigns"],
  ["/admin/influencers", "Influencers"],
  ["/admin/sales", "Sales"],
  ["/admin/payouts", "Payouts"],
  ["/admin/settings", "Settings"],
] as const;

export function AdminShell({ name, children }: { name: string; children: React.ReactNode }) {
  const path = usePathname();
  return (
    <div className="min-h-screen lg:grid lg:grid-cols-[220px_1fr]">
      <aside className="no-print border-b border-white/10 lg:border-b-0 lg:border-r">
        <div className="px-4 py-4">
          <p className="text-sm font-semibold">YAS Marketing</p>
          <p className="text-xs text-white/50">{name}</p>
        </div>
        <nav className="flex gap-1 overflow-x-auto px-2 pb-3 lg:block lg:space-y-1 lg:px-3">
          {adminLinks.map(([href, label]) => {
            const active = href === "/admin" ? path === "/admin" : path.startsWith(href);
            return (
              <Link key={href} href={href} className={cn("inline-flex min-h-11 items-center rounded-xl px-3 text-sm", active ? "bg-[#3898ec]/20 text-white" : "text-white/65")}>
                {label}
              </Link>
            );
          })}
        </nav>
      </aside>
      <main className="px-4 py-5 lg:px-8">{children}</main>
    </div>
  );
}
