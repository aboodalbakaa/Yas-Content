import Link from "next/link";
import { Constellation } from "@/components/constellation";
import { ThemeToggle } from "@/components/theme";
import { Wordmark } from "@/components/ui";

const rows = [
  ["Master code", "GLOW-2026"],
  ["Child code", "MAYA-GLOW"],
  ["Tracking link", "/r/MAYA-GLOW"],
  ["Order", "$180.00"],
  ["Brand deal 20%", "$36.00"],
  ["YAS margin", "$12.60"],
  ["Influencer payout", "$23.40"],
];

export default function HomePage() {
  return (
    <div className="min-h-screen bg-bg text-ink">
      <header className="sticky top-0 z-20 border-b border-line bg-bg">
        <div className="mx-auto flex h-14 max-w-7xl items-center justify-between px-4 md:px-6">
          <Wordmark />
          <nav className="hidden items-center gap-5 text-sm text-muted md:flex">
            <a href="#workflow">Workflow</a>
            <Link href="/privacy">Privacy</Link>
          </nav>
          <div className="flex items-center gap-2">
            <ThemeToggle />
            <Link href="/login" className="inline-flex h-8 items-center rounded-[6px] bg-accent px-3 text-sm font-medium text-accent-fg hover:opacity-[0.88]">Sign in</Link>
          </div>
        </div>
      </header>
      <main>
        <section className="relative overflow-hidden border-b border-line">
          <Constellation />
          <div className="relative mx-auto grid max-w-7xl gap-10 px-4 py-16 md:px-6 lg:grid-cols-2 lg:py-24">
            <div>
              <p className="num text-xs text-faint">YAS Marketing</p>
              <h1 className="h-display mt-4 max-w-xl">Codes, proof, and a ledger that adds up.</h1>
              <p className="prose-market mt-5 max-w-md">YAS Content issues each creator a child discount code tied to the brand master code, then splits every attributed order into what the brand owes, what the creator is paid, and what YAS keeps.</p>
              <div className="mt-8 flex flex-wrap gap-2">
                <Link href="/signup" className="inline-flex h-11 items-center rounded-[6px] bg-accent px-4 text-sm font-medium text-accent-fg hover:opacity-[0.88]">Create a creator account</Link>
                <Link href="/login" className="inline-flex h-11 items-center rounded-[6px] border border-line px-4 text-sm font-medium">YAS team login</Link>
              </div>
            </div>
            <div className="rounded-xl border border-line bg-card">
              <div className="flex h-12 items-center justify-between border-b border-line px-4">
                <p className="text-sm font-medium">Commission waterfall</p>
                <p className="num text-xs text-faint">USD</p>
              </div>
              <dl>
                {rows.map(([label, value]) => (
                  <div key={label} className="flex items-center justify-between border-b border-line px-4 py-3 last:border-b-0">
                    <dt className="text-sm text-muted">{label}</dt>
                    <dd className="num text-sm text-ink">{value}</dd>
                  </div>
                ))}
              </dl>
            </div>
          </div>
        </section>
        <section id="workflow" className="mx-auto max-w-7xl px-4 py-16 md:px-6">
          <h2 className="h-section max-w-xl">Three records. One order.</h2>
          <div className="mt-10 grid gap-4 lg:grid-cols-3">
            <article className="rounded-xl border border-line bg-card p-5">
              <p className="num text-xs text-faint">01</p>
              <h3 className="mt-3 text-base font-semibold tracking-[-0.025em]">Brand deal and master code</h3>
              <p className="mt-2 text-sm text-muted">Ops stores the rate, the master code, and the product brief. Creators never invent the offer.</p>
              <p className="num mt-6 text-sm">GLOW-2026 · 20%</p>
            </article>
            <article className="rounded-xl border border-line bg-card p-5">
              <p className="num text-xs text-faint">02</p>
              <h3 className="mt-3 text-base font-semibold tracking-[-0.025em]">Child code and tracking link</h3>
              <p className="mt-2 text-sm text-muted">Join once. The desk issues a code and a /r link that still points at the master deal.</p>
              <p className="num mt-6 text-sm">MAYA-GLOW · /r/MAYA-GLOW</p>
            </article>
            <article className="rounded-xl border border-line bg-card p-5">
              <p className="num text-xs text-faint">03</p>
              <h3 className="mt-3 text-base font-semibold tracking-[-0.025em]">Proof and the payout split</h3>
              <p className="mt-2 text-sm text-muted">Sales and KPI counts land on the same campaign. The ledger stays pending, approved, then paid.</p>
              <p className="num mt-6 text-sm">$12.60 kept · $23.40 owed</p>
            </article>
          </div>
        </section>
      </main>
      <footer className="border-t border-line">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-6 text-sm text-faint md:px-6">
          <span>YAS Marketing</span>
          <Link href="/privacy">Privacy</Link>
        </div>
      </footer>
    </div>
  );
}
