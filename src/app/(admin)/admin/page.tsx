import { sql } from "drizzle-orm";
import Link from "next/link";
import { TrendChart } from "@/components/trend-chart";
import { Card, Stat } from "@/components/ui";
import { db } from "@/db";
import { campaigns, kpiSnapshots } from "@/db/schema";
import { influencerCodes } from "@/db/schema/influencers";
import { payoutLedger } from "@/db/schema/ledger";
import { salesEvents } from "@/db/schema/sales";
import { formatMoney } from "@/lib/money";
import { requireRole } from "@/server/auth/guards";

export default async function AdminHome() {
  await requireRole("admin");
  const [sales] = await db.select({
    net: sql<number>`coalesce(sum(case when ${salesEvents.eventType} = 'sale' then ${salesEvents.amountMinor} else -${salesEvents.amountMinor} end),0)::int`,
  }).from(salesEvents);
  const commission = await db.select({
    type: payoutLedger.entryType,
    total: sql<number>`coalesce(sum(${payoutLedger.amountMinor}),0)::int`,
  }).from(payoutLedger).groupBy(payoutLedger.entryType);
  const map = Object.fromEntries(commission.map((row) => [row.type, Number(row.total)]));
  const [kpis] = await db.select({
    views: sql<number>`coalesce(sum(${kpiSnapshots.views}),0)::bigint`,
    likes: sql<number>`coalesce(sum(${kpiSnapshots.likes}),0)::int`,
    followers: sql<number>`coalesce(max(${kpiSnapshots.followers}),0)::int`,
  }).from(kpiSnapshots);
  const [clicks] = await db.select({ clicks: sql<number>`coalesce(sum(${influencerCodes.clickCount}),0)::int` }).from(influencerCodes);
  const daily = await db.select({
    day: sql<string>`to_char(${salesEvents.occurredAt}, 'YYYY-MM-DD')`,
    sales: sql<number>`coalesce(sum(case when ${salesEvents.eventType} = 'sale' then ${salesEvents.amountMinor} else -${salesEvents.amountMinor} end),0)::int`,
  }).from(salesEvents).groupBy(sql`1`).orderBy(sql`1`).limit(30);
  const top = await db.select({ id: campaigns.id, title: campaigns.title }).from(campaigns).limit(6);
  return (
    <div className="space-y-6">
      <div>
        <p className="text-xs uppercase tracking-[0.2em] text-[#8ec8ff]">Brand proof</p>
        <h1 className="text-3xl font-semibold">YAS ops</h1>
      </div>
      <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
        <Stat label="Net sales" value={formatMoney(Number(sales?.net ?? 0), "USD")} />
        <Stat label="Brand owes YAS" value={formatMoney(map.brand_commission ?? 0, "USD")} />
        <Stat label="Influencer payable" value={formatMoney(map.influencer_commission ?? 0, "USD")} />
        <Stat label="YAS keeps" value={formatMoney(map.yas_net ?? 0, "USD")} />
        <Stat label="Reach views" value={Number(kpis?.views ?? 0).toLocaleString()} />
        <Stat label="Likes" value={Number(kpis?.likes ?? 0).toLocaleString()} />
        <Stat label="Tracked clicks" value={Number(clicks?.clicks ?? 0).toLocaleString()} />
        <Stat label="Peak followers" value={Number(kpis?.followers ?? 0).toLocaleString()} />
      </div>
      <Card>
        <h2 className="mb-3 font-medium">Sales, last periods</h2>
        <TrendChart data={daily} />
      </Card>
      <div className="grid gap-3 sm:grid-cols-2">
        {top.map((campaign) => (
          <Link key={campaign.id} href={`/admin/campaigns/${campaign.id}/report`} className="rounded-2xl border border-white/10 p-4 hover:border-[#3898ec]">
            <p className="font-medium">{campaign.title}</p>
            <p className="text-sm text-[#8ec8ff]">Open brand proof</p>
          </Link>
        ))}
      </div>
    </div>
  );
}
