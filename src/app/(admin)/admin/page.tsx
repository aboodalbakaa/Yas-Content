import { and, eq, sql } from "drizzle-orm";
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
  const sales = await db.select({
    currency: salesEvents.currency,
    net: sql<string>`coalesce(sum(case when ${salesEvents.eventType} = 'sale' then ${salesEvents.amountMinor} else -${salesEvents.amountMinor} end),0)::bigint`,
  }).from(salesEvents).groupBy(salesEvents.currency);
  const commission = await db.select({
    type: payoutLedger.entryType,
    currency: payoutLedger.currency,
    total: sql<string>`coalesce(sum(${payoutLedger.amountMinor}),0)::bigint`,
  }).from(payoutLedger).groupBy(payoutLedger.entryType, payoutLedger.currency);
  const [kpis] = await db.select({
    views: sql<number>`coalesce(sum(${kpiSnapshots.views}),0)::bigint`,
    likes: sql<number>`coalesce(sum(${kpiSnapshots.likes}),0)::int`,
    followers: sql<number>`coalesce(max(${kpiSnapshots.followers}),0)::int`,
  }).from(kpiSnapshots);
  const [clicks] = await db.select({ clicks: sql<number>`coalesce(sum(${influencerCodes.clickCount}),0)::int` }).from(influencerCodes);
  const daily = await db.select({
    day: sql<string>`to_char(${salesEvents.occurredAt}, 'YYYY-MM-DD')`,
    sales: sql<string>`coalesce(sum(case when ${salesEvents.eventType} = 'sale' then ${salesEvents.amountMinor} else -${salesEvents.amountMinor} end),0)::bigint`,
  }).from(salesEvents).groupBy(sql`1`).orderBy(sql`1`).limit(30);
  const [activeCount] = await db.select({ total: sql<number>`count(*)::int` }).from(campaigns).where(eq(campaigns.status, "active"));
  const pending = await db.select({
    currency: payoutLedger.currency,
    total: sql<string>`coalesce(sum(${payoutLedger.amountMinor}),0)::bigint`,
  }).from(payoutLedger).where(and(eq(payoutLedger.entryType, "influencer_commission"), eq(payoutLedger.status, "pending"))).groupBy(payoutLedger.currency);
  const yasNet = commission.filter((row) => row.type === "yas_net");
  const currencies = Array.from(new Set([
    ...sales.map((row) => row.currency.trim()),
    ...yasNet.map((row) => row.currency.trim()),
    ...pending.map((row) => row.currency.trim()),
  ].filter(Boolean))).sort();
  const shown = currencies.length > 0 ? currencies : ["CAD"];
  const amount = (rows: { currency: string; total?: string; net?: string }[], currency: string, key: "total" | "net") => {
    const row = rows.find((item) => item.currency.trim() === currency);
    return formatMoney(Number(row?.[key] ?? 0), currency);
  };
  const top = await db.select({ id: campaigns.id, title: campaigns.title, status: campaigns.status, slug: campaigns.slug }).from(campaigns).limit(8);
  return (
    <div className="space-y-6">
      <h1 className="h-app">Overview</h1>
      <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
        {shown.map((currency) => (
          <Stat key={`gmv-${currency}`} label={`GMV ${currency}`} value={amount(sales, currency, "net")} hint={`${Number(kpis?.views ?? 0).toLocaleString()} views · ${Number(clicks?.clicks ?? 0).toLocaleString()} clicks`} />
        ))}
        {shown.map((currency) => (
          <Stat key={`yas-${currency}`} label={`YAS net margin ${currency}`} value={amount(yasNet, currency, "total")} />
        ))}
        {shown.map((currency) => (
          <Stat key={`pending-${currency}`} label={`Pending influencer payouts ${currency}`} value={amount(pending, currency, "total")} />
        ))}
        <Stat label="Active campaigns" value={String(activeCount?.total ?? 0)} />
      </div>
      <Card>
        <h2 className="mb-3 font-medium">Sales, last periods</h2>
        <TrendChart data={daily.map((row) => ({ day: row.day, sales: Number(row.sales) }))} />
      </Card>
      <Card className="overflow-x-auto p-0">
        <table className="w-full text-left text-sm">
          <thead className="text-faint">
            <tr className="border-b border-line">
              <th className="px-4 py-2 font-medium">Campaign</th>
              <th className="px-4 py-2 font-medium">Status</th>
              <th className="px-4 py-2 font-medium">Slug</th>
            </tr>
          </thead>
          <tbody>
            {top.map((campaign) => (
              <tr key={campaign.id} className="border-b border-line last:border-0">
                <td className="px-4 py-2"><Link href={`/admin/campaigns/${campaign.id}/report`} className="hover:text-accent">{campaign.title}</Link></td>
                <td className="px-4 py-2 text-muted">{campaign.status}</td>
                <td className="num px-4 py-2 text-muted">{campaign.slug}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </Card>
    </div>
  );
}
