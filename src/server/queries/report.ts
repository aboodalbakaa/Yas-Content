import "server-only";
import { and, eq, gte, lte, sql } from "drizzle-orm";
import { db } from "@/db";
import { campaigns } from "@/db/schema";
import { influencerProfiles } from "@/db/schema/influencers";
import { kpiSnapshots } from "@/db/schema/kpi";
import { payoutLedger } from "@/db/schema/ledger";
import { salesEvents } from "@/db/schema/sales";

export async function campaignReport(campaignId: string, from?: string, to?: string) {
  const campaign = await db.query.campaigns.findFirst({ where: eq(campaigns.id, campaignId) });
  if (!campaign) return null;
  const saleWhere = [eq(salesEvents.campaignId, campaignId)];
  if (from) saleWhere.push(gte(salesEvents.occurredAt, new Date(from)));
  if (to) saleWhere.push(lte(salesEvents.occurredAt, new Date(to)));
  const sales = await db
    .select({
      orders: sql<number>`count(*) filter (where ${salesEvents.eventType} = 'sale' and ${salesEvents.attributionStatus} = 'attributed')::int`,
      net: sql<number>`coalesce(sum(case when ${salesEvents.eventType} = 'sale' then ${salesEvents.amountMinor} when ${salesEvents.eventType} in ('refund','cancel') then -${salesEvents.amountMinor} else 0 end),0)::int`,
    })
    .from(salesEvents)
    .where(and(...saleWhere));
  const kpis = await db
    .select({
      views: sql<number>`coalesce(sum(${kpiSnapshots.views}),0)::int`,
      likes: sql<number>`coalesce(sum(${kpiSnapshots.likes}),0)::int`,
      comments: sql<number>`coalesce(sum(${kpiSnapshots.comments}),0)::int`,
      shares: sql<number>`coalesce(sum(${kpiSnapshots.shares}),0)::int`,
      saves: sql<number>`coalesce(sum(${kpiSnapshots.saves}),0)::int`,
      clicks: sql<number>`coalesce(sum(${kpiSnapshots.clicks}),0)::int`,
      followers: sql<number>`coalesce(max(${kpiSnapshots.followers}),0)::int`,
    })
    .from(kpiSnapshots)
    .where(eq(kpiSnapshots.campaignId, campaignId));
  const commission = await db
    .select({
      type: payoutLedger.entryType,
      total: sql<number>`coalesce(sum(${payoutLedger.amountMinor}),0)::int`,
    })
    .from(payoutLedger)
    .where(eq(payoutLedger.campaignId, campaignId))
    .groupBy(payoutLedger.entryType);
  const byInfluencer = await db
    .select({
      influencerId: salesEvents.influencerId,
      name: influencerProfiles.displayName,
      handle: influencerProfiles.handle,
      net: sql<number>`coalesce(sum(case when ${salesEvents.eventType} = 'sale' then ${salesEvents.amountMinor} else -${salesEvents.amountMinor} end),0)::int`,
      orders: sql<number>`count(*) filter (where ${salesEvents.eventType} = 'sale')::int`,
    })
    .from(salesEvents)
    .leftJoin(influencerProfiles, eq(salesEvents.influencerId, influencerProfiles.id))
    .where(and(eq(salesEvents.campaignId, campaignId), eq(salesEvents.attributionStatus, "attributed")))
    .groupBy(salesEvents.influencerId, influencerProfiles.displayName, influencerProfiles.handle);
  const daily = await db
    .select({
      day: sql<string>`to_char(${salesEvents.occurredAt}, 'YYYY-MM-DD')`,
      sales: sql<number>`coalesce(sum(case when ${salesEvents.eventType} = 'sale' then ${salesEvents.amountMinor} else -${salesEvents.amountMinor} end),0)::int`,
    })
    .from(salesEvents)
    .where(eq(salesEvents.campaignId, campaignId))
    .groupBy(sql`to_char(${salesEvents.occurredAt}, 'YYYY-MM-DD')`)
    .orderBy(sql`to_char(${salesEvents.occurredAt}, 'YYYY-MM-DD')`);
  return { campaign, kpis: kpis[0], sales: sales[0], commission, byInfluencer, daily };
}
