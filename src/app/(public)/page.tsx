import Link from "next/link";

const steps = [
  ["1", "YAS signs the brand", "A percentage-of-sales deal and a master discount code stay with YAS Marketing."],
  ["2", "Campaigns arrive ready", "Ops builds the brief, product, and offer, then pushes it to the right creators."],
  ["3", "You get your own code", "Join once. Your discount code and /r tracking link stay linked to the master code."],
  ["4", "Sales become a ledger", "Orders come in by CSV or webhook. Brand owes YAS, YAS pays you, YAS keeps the rest."],
];

export default function HomePage() {
  return (
    <main className="mx-auto min-h-screen max-w-5xl px-4 py-8">
      <header className="flex items-center justify-between">
        <p className="text-sm font-semibold tracking-[0.2em]">YAS MARKETING</p>
        <div className="flex gap-2">
          <Link className="inline-flex min-h-11 items-center px-3 text-sm" href="/login">Sign in</Link>
          <Link className="inline-flex min-h-11 items-center rounded-full bg-[#3898ec] px-4 text-sm font-semibold" href="/signup">Join</Link>
        </div>
      </header>
      <section className="relative mt-16 overflow-hidden rounded-[2rem] border border-white/10 px-6 py-16 sm:px-12">
        <div className="pointer-events-none absolute -left-20 top-0 h-64 w-64 rounded-full bg-[#3898ec]/30 blur-3xl" />
        <p className="text-sm text-[#8ec8ff]">Influencer & affiliate desk</p>
        <h1 className="mt-3 max-w-3xl text-4xl font-semibold leading-tight sm:text-6xl">Campaigns, codes, and a clear payout waterfall.</h1>
        <p className="mt-5 max-w-2xl text-lg text-white/70">YAS Marketing sends ready-made product campaigns to creators. Each join issues a child discount code tied back to the brand’s master code. Sales and KPIs stay in one ledger.</p>
        <div className="mt-8 flex flex-wrap gap-3">
          <Link className="inline-flex min-h-11 items-center rounded-full bg-white px-5 text-sm font-semibold text-black" href="/signup">Create a creator account</Link>
          <Link className="inline-flex min-h-11 items-center rounded-full border border-white/15 px-5 text-sm" href="/login">YAS team login</Link>
        </div>
      </section>
      <section className="mt-10 grid gap-4 sm:grid-cols-2">
        {steps.map(([n, title, body]) => (
          <article key={n} className="rounded-2xl border border-white/10 bg-white/[0.03] p-5">
            <p className="text-[#3898ec]">{n}</p>
            <h2 className="mt-2 text-xl font-medium">{title}</h2>
            <p className="mt-2 text-sm text-white/65">{body}</p>
          </article>
        ))}
      </section>
      <footer className="mt-12 flex gap-4 text-sm text-white/45">
        <Link href="/privacy">Privacy</Link>
        <span>YAS Marketing</span>
      </footer>
    </main>
  );
}
