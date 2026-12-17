import { and, eq, sql } from "drizzle-orm";
import Link from "next/link";
import { Badge, Card, Empty, Stat } from "@/components/ui";
import { db } from "@/db";
import { campaigns } from "@/db/schema";
import { campaignAssignments, influencerCodes, influencerProfiles } from "@/db/schema/influencers";
import { payoutLedger } from "@/db/schema/ledger";
import { salesEvents } from "@/db/schema/sales";
import { formatMoney } from "@/lib/money";
import { requireRole } from "@/server/auth/guards";

export default async function InfluencerHome() {
  const session = await requireRole("influencer");
  const profile = await db.query.influencerProfiles.findFirst({ where: eq(influencerProfiles.userId, session.user.id) });
  if (!profile) return null;
  const rows = await db
    .select({ assignment: campaignAssignments, campaign: campaigns, code: influencerCodes })
    .from(campaignAssignments)
    .innerJoin(campaigns, eq(campaignAssignments.campaignId, campaigns.id))
    .leftJoin(influencerCodes, eq(influencerCodes.assignmentId, campaignAssignments.id))
    .where(eq(campaignAssignments.influencerId, profile.id));
  const money = await db
    .select({ status: payoutLedger.status, currency: payoutLedger.currency, total: sql<string>`coalesce(sum(${payoutLedger.amountMinor}),0)::bigint` })
    .from(payoutLedger)
    .where(and(eq(payoutLedger.influencerId, profile.id), eq(payoutLedger.entryType, "influencer_commission")))
    .groupBy(payoutLedger.status, payoutLedger.currency);
  const currency = (money[0]?.currency ?? rows[0]?.campaign.currency ?? "USD").trim();
  const totals = { pending: 0, approved: 0, paid: 0 };
  for (const row of money.filter((item) => item.currency.trim() === currency)) totals[row.status] = Number(row.total);
  const clicks = rows.reduce((sum, row) => sum + (row.code?.clickCount ?? 0), 0);
  const [sales] = await db
    .select({
      net: sql<string>`coalesce(sum(case when ${salesEvents.eventType} = 'sale' then ${salesEvents.amountMinor} else -${salesEvents.amountMinor} end),0)::bigint`,
    })
    .from(salesEvents)
    .where(and(eq(salesEvents.influencerId, profile.id), eq(salesEvents.attributionStatus, "attributed")));
  return (
    <div className="space-y-5">
      <div>
        <h1 className="text-2xl font-semibold">Hello, {profile.displayName}</h1>
        <p className="text-sm text-white/55">{profile.totalFollowers.toLocaleString()} followers · {(profile.avgEngagementBps / 100).toFixed(2)}% engagement</p>
      </div>
      <div className="grid grid-cols-2 gap-3">
        <Stat label="Clicks" value={String(clicks)} />
        <Stat label="Attributed sales" value={formatMoney(Number(sales?.net ?? 0), currency)} />
        <Stat label="Pending" value={formatMoney(totals.pending, currency)} />
        <Stat label="Approved" value={formatMoney(totals.approved, currency)} />
        <Stat label="Paid" value={formatMoney(totals.paid, currency)} />
      </div>
      <h2 className="text-lg font-medium">Active campaigns</h2>
      {rows.filter((row) => row.assignment.status === "joined" || row.assignment.status === "invited").length === 0 ? (
        <Empty title="No campaigns yet" body="When YAS pushes a campaign, it will show up here." />
      ) : rows.map((row) => (
        <Link key={row.assignment.id} href={`/app/campaigns/${row.campaign.id}`}>
          <Card className="hover:border-[#3898ec]/50">
            <div className="flex items-center justify-between gap-3">
              <div>
                <p className="font-medium">{row.campaign.title}</p>
                <p className="text-sm text-white/55">{row.campaign.productName}</p>
              </div>
              <Badge tone={row.assignment.status === "joined" ? "green" : "amber"}>{row.assignment.status}</Badge>
            </div>
          </Card>
        </Link>
      ))}
    </div>
  );
}
