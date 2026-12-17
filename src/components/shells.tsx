"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { cn } from "@/utils/cn";
import { ThemeToggle } from "./theme";
import { Wordmark } from "./ui";

const tabs = [
  { href: "/app", label: "Home" },
  { href: "/app/campaigns", label: "Campaigns" },
  { href: "/app/studio", label: "Studio" },
  { href: "/app/earnings", label: "Earnings" },
  { href: "/app/profile", label: "Profile" },
  { href: "/app/settings", label: "Settings" },
];

function SignOutButton({ className }: { className?: string }) {
  const router = useRouter();
  return (
    <button
      type="button"
      className={className}
      onClick={async () => {
        await fetch("/api/auth/sign-out", { method: "POST" });
        router.push("/");
        router.refresh();
      }}
    >
      Sign out
    </button>
  );
}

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
              <Link key={tab.href} href={tab.href} aria-current={active ? "page" : undefined} className={cn("inline-flex h-8 items-center rounded-[6px] px-2.5 text-sm", active ? "bg-card text-ink" : "text-muted")}>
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
        <ul className="grid grid-cols-6">
          {tabs.map((tab) => {
            const active = tab.href === "/app" ? path === "/app" : path.startsWith(tab.href);
            return (
              <li key={tab.href}>
                <Link href={tab.href} aria-current={active ? "page" : undefined} className={cn("flex h-11 items-center justify-center px-0.5 text-center text-[11px] font-medium leading-none", active ? "text-accent" : "text-muted")}>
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
  useEffect(() => {
    if (!open) return;
    function onKey(event: KeyboardEvent) {
      if (event.key === "Escape") setOpen(false);
    }
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open]);
  const nav = (
    <nav className="flex flex-col gap-0.5">
      {adminLinks.map(([href, label]) => {
        const active = href === "/admin" ? path === "/admin" : path.startsWith(href);
        return (
          <Link key={href} href={href} aria-current={active ? "page" : undefined} onClick={() => setOpen(false)} className={cn("flex h-8 items-center rounded-[6px] px-2.5 text-sm", active ? "bg-card text-ink" : "text-muted")}>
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
        <div className="mt-6 flex flex-col gap-3 px-5">
          <p className="text-xs text-faint">{name}</p>
          <SignOutButton className="inline-flex h-8 items-center rounded-[6px] border border-line px-2.5 text-sm text-muted" />
        </div>
      </aside>
      <div>
        <header className="no-print sticky top-0 z-20 flex h-14 items-center justify-between border-b border-line bg-bg px-4 lg:px-6">
          <button type="button" className="inline-flex h-8 items-center rounded-[6px] border border-line px-2.5 text-sm lg:hidden" aria-expanded={open} aria-controls="admin-nav" onClick={() => setOpen(true)}>Menu</button>
          <span className="hidden text-sm text-muted lg:inline">Operations</span>
          <div className="ml-auto flex items-center gap-3">
            <span className="max-w-[160px] truncate text-sm text-muted">{name}</span>
            <SignOutButton className="inline-flex h-8 items-center rounded-[6px] border border-line px-2.5 text-sm text-muted" />
            <ThemeToggle />
          </div>
        </header>
        {open ? (
          <div id="admin-nav" className="fixed inset-0 z-30 overflow-y-auto bg-bg lg:hidden">
            <div className="flex h-14 items-center justify-between border-b border-line px-4">
              <Wordmark href="/admin" onClick={() => setOpen(false)} />
              <button type="button" className="h-8 rounded-[6px] border border-line px-2.5 text-sm" onClick={() => setOpen(false)}>Close</button>
            </div>
            <div className="space-y-4 p-3">
              {nav}
              <SignOutButton className="inline-flex h-8 items-center rounded-[6px] border border-line px-2.5 text-sm text-muted" />
            </div>
          </div>
        ) : null}
        <main className="mx-auto max-w-7xl px-4 py-6 lg:px-6">{children}</main>
      </div>
    </div>
  );
}
