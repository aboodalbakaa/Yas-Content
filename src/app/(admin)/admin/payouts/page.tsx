import { and, desc, eq, sql } from "drizzle-orm";
import { PayoutButtons } from "@/components/admin-forms";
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
    total: sql<number>`coalesce(sum(${payoutLedger.amountMinor}),0)::int`,
    currency: payoutLedger.currency,
  }).from(payoutLedger)
    .leftJoin(influencerProfiles, eq(payoutLedger.influencerId, influencerProfiles.id))
    .where(eq(payoutLedger.entryType, "influencer_commission"))
    .groupBy(influencerProfiles.displayName, payoutLedger.status, payoutLedger.currency);
  const pending = await db.select().from(payoutLedger).where(and(eq(payoutLedger.status, "approved"), eq(payoutLedger.entryType, "influencer_commission"))).orderBy(desc(payoutLedger.createdAt)).limit(25);
  const brandSide = await db.select({
    status: payoutLedger.status,
    total: sql<number>`coalesce(sum(${payoutLedger.amountMinor}),0)::int`,
  }).from(payoutLedger).where(eq(payoutLedger.entryType, "brand_commission")).groupBy(payoutLedger.status);
  return (
    <div className="space-y-5">
      <div>
        <p className="text-xs uppercase tracking-[0.2em] text-[#8ec8ff]">Waterfall</p>
        <h1 className="text-3xl font-semibold">Payout ledger</h1>
        <p className="text-sm text-white/60">Brand owner → YAS Marketing → influencers. Amounts never change. Only status moves pending, approved, paid.</p>
      </div>
      <div className="grid gap-3 sm:grid-cols-3">
        {brandSide.map((row) => <Stat key={row.status} label={`Brand → YAS ${row.status}`} value={formatMoney(Number(row.total), "USD")} />)}
      </div>
      <PayoutButtons entryIds={pending.map((row) => row.id)} />
      <Card>
        {balances.map((row) => <p key={`${row.name}-${row.status}`} className="text-sm">{row.name ?? "House"} · {row.status} · {formatMoney(Number(row.total), row.currency)}</p>)}
      </Card>
    </div>
  );
}
