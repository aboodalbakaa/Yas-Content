import { and, desc, eq, sql } from "drizzle-orm";
import { PayoutDesk } from "@/components/admin-forms";
import { Card, Stat } from "@/components/ui";
import { db } from "@/db";
import { influencerProfiles } from "@/db/schema";
import { payoutLedger } from "@/db/schema/ledger";
import { formatMoney } from "@/lib/money";
import { requireRole } from "@/server/auth/guards";

export default async function PayoutsPage() {
  await requireRole("admin");
  const balances = await db.select({
    name: influencerProfiles.displayName,
    status: payoutLedger.status,
    total: sql<string>`coalesce(sum(${payoutLedger.amountMinor}),0)::bigint`,
    currency: payoutLedger.currency,
  }).from(payoutLedger)
    .leftJoin(influencerProfiles, eq(payoutLedger.influencerId, influencerProfiles.id))
    .where(eq(payoutLedger.entryType, "influencer_commission"))
    .groupBy(influencerProfiles.displayName, payoutLedger.status, payoutLedger.currency);
  const pending = await db.select({
    id: payoutLedger.id,
    influencerId: payoutLedger.influencerId,
    currency: payoutLedger.currency,
    amountMinor: payoutLedger.amountMinor,
    name: influencerProfiles.displayName,
  }).from(payoutLedger)
    .leftJoin(influencerProfiles, eq(payoutLedger.influencerId, influencerProfiles.id))
    .where(and(eq(payoutLedger.status, "approved"), eq(payoutLedger.entryType, "influencer_commission")))
    .orderBy(desc(payoutLedger.createdAt))
    .limit(200);
  const brandSide = await db.select({
    status: payoutLedger.status,
    currency: payoutLedger.currency,
    total: sql<string>`coalesce(sum(${payoutLedger.amountMinor}),0)::bigint`,
  }).from(payoutLedger).where(eq(payoutLedger.entryType, "brand_commission")).groupBy(payoutLedger.status, payoutLedger.currency);
  return (
    <div className="space-y-5">
      <div>
        <p className="text-xs uppercase tracking-[0.2em] text-accent">Waterfall</p>
        <h1 className="h-app">Payout ledger</h1>
        <a className="mt-2 inline-flex h-11 items-center text-sm text-accent" href="/api/payouts/export">Export approved payouts (CSV)</a>
        <p className="text-sm text-muted">The file includes HST/GST registration and number when a Canadian creator has saved them.</p>
        <p className="text-sm text-muted">Brand owner → YAS Marketing → influencers. Amounts never change. Only status moves pending, approved, paid.</p>
      </div>
      <div className="grid gap-3 sm:grid-cols-3">
        {brandSide.map((row) => <Stat key={`${row.status}-${row.currency}`} label={`Brand → YAS ${row.status} ${row.currency.trim()}`} value={formatMoney(Number(row.total), row.currency)} />)}
      </div>
      <PayoutDesk rows={pending.map((row) => ({
        id: row.id,
        influencerId: row.influencerId,
        currency: row.currency.trim(),
        amountMinor: row.amountMinor,
        name: row.name ?? "Creator",
      }))} />
      <Card>
        {balances.map((row) => <p key={`${row.name}-${row.status}`} className="text-sm">{row.name ?? "House"} · {row.status} · {formatMoney(Number(row.total), row.currency)}</p>)}
      </Card>
    </div>
  );
}
