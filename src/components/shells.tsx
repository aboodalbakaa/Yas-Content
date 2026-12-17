"use client";

import { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { cn } from "@/utils/cn";
import { ThemeToggle } from "./theme";
import { Wordmark } from "./ui";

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
    <div className="min-h-screen bg-bg pb-[calc(4.5rem+var(--safe-bottom))] md:pb-0">
      <header className="no-print sticky top-0 z-20 flex h-14 items-center justify-between border-b border-line bg-bg px-4">
        <Wordmark href="/app" />
        <nav className="hidden items-center gap-1 md:flex">
          {tabs.map((tab) => {
            const active = tab.href === "/app" ? path === "/app" : path.startsWith(tab.href);
            return (
              <Link key={tab.href} href={tab.href} className={cn("inline-flex h-8 items-center rounded-[6px] px-2.5 text-sm", active ? "bg-card text-ink" : "text-muted")}>
                {tab.label}
              </Link>
            );
          })}
        </nav>
        <div className="flex items-center gap-3">
          <span className="hidden max-w-[180px] truncate text-sm text-muted sm:inline">{name}</span>
          <ThemeToggle />
        </div>
      </header>
      <main className="mx-auto w-full max-w-7xl px-4 py-6 md:px-6">{children}</main>
      <nav className="no-print fixed inset-x-0 bottom-0 z-20 border-t border-line bg-bg md:hidden" style={{ paddingBottom: "var(--safe-bottom)" }}>
        <ul className="grid grid-cols-5">
          {tabs.map((tab) => {
            const active = tab.href === "/app" ? path === "/app" : path.startsWith(tab.href);
            return (
              <li key={tab.href}>
                <Link href={tab.href} className={cn("flex h-11 items-center justify-center text-[12px] font-medium", active ? "text-accent" : "text-muted")}>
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
  const [open, setOpen] = useState(false);
  const nav = (
    <nav className="flex flex-col gap-0.5">
      {adminLinks.map(([href, label]) => {
        const active = href === "/admin" ? path === "/admin" : path.startsWith(href);
        return (
          <Link key={href} href={href} onClick={() => setOpen(false)} className={cn("flex h-8 items-center rounded-[6px] px-2.5 text-sm", active ? "bg-card text-ink" : "text-muted")}>
            {label}
          </Link>
        );
      })}
    </nav>
  );
  return (
    <div className="min-h-screen bg-bg lg:grid lg:grid-cols-[220px_1fr]">
      <aside className="no-print hidden border-r border-line lg:block">
        <div className="flex h-14 items-center px-4"><Wordmark href="/admin" /></div>
        <div className="px-3">{nav}</div>
        <p className="px-5 pt-6 text-xs text-faint">{name}</p>
      </aside>
      <div>
        <header className="no-print sticky top-0 z-20 flex h-14 items-center justify-between border-b border-line bg-bg px-4 lg:px-6">
          <button type="button" className="inline-flex h-8 items-center rounded-[6px] border border-line px-2.5 text-sm lg:hidden" onClick={() => setOpen(true)}>Menu</button>
          <span className="hidden text-sm text-muted lg:inline">Operations</span>
          <div className="ml-auto flex items-center gap-3">
            <span className="max-w-[160px] truncate text-sm text-muted">{name}</span>
            <ThemeToggle />
          </div>
        </header>
        {open ? (
          <div className="fixed inset-0 z-30 bg-bg lg:hidden">
            <div className="flex h-14 items-center justify-between border-b border-line px-4">
              <Wordmark href="/admin" />
              <button type="button" className="h-8 rounded-[6px] border border-line px-2.5 text-sm" onClick={() => setOpen(false)}>Close</button>
            </div>
            <div className="p-3">{nav}</div>
          </div>
        ) : null}
        <main className="mx-auto max-w-7xl px-4 py-6 lg:px-6">{children}</main>
      </div>
    </div>
  );
}
