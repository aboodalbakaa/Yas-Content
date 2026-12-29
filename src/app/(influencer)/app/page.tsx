import { and, eq, notInArray, sql } from "drizzle-orm";
import Link from "next/link";
import { Badge, Card, Empty, Stat } from "@/components/ui";
import { db } from "@/db";
import { campaigns } from "@/db/schema";
import { campaignAssignments, influencerCodes, influencerProfiles } from "@/db/schema/influencers";
import { payoutLedger } from "@/db/schema/ledger";
import { salesEvents } from "@/db/schema/sales";
import { formatMoney } from "@/lib/money";
import { kindBadge } from "@/lib/yas-ops";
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
  const clicks = rows.reduce((sum, row) => sum + (row.code?.clickCount ?? 0), 0);
  const sales = await db
    .select({
      currency: salesEvents.currency,
      net: sql<string>`coalesce(sum(case when ${salesEvents.eventType} = 'sale' then ${salesEvents.amountMinor} else -${salesEvents.amountMinor} end),0)::bigint`,
    })
    .from(salesEvents)
    .where(and(eq(salesEvents.influencerId, profile.id), eq(salesEvents.attributionStatus, "attributed")))
    .groupBy(salesEvents.currency);
  const currencies = Array.from(new Set([
    ...money.map((row) => row.currency.trim()),
    ...sales.map((row) => row.currency.trim()),
    ...rows.map((row) => row.campaign.currency.trim()),
  ].filter(Boolean))).sort();
  const shown = currencies.length > 0 ? currencies : ["CAD"];
  return (
    <div className="space-y-5">
      <div>
        <h1 className="h-app">Hello, {profile.displayName}</h1>
        <p className="text-sm text-muted">{profile.totalFollowers.toLocaleString()} followers · {(profile.avgEngagementBps / 100).toFixed(2)}% engagement</p>
      </div>
      <div className="grid grid-cols-2 gap-3">
        <Stat label="Clicks" value={String(clicks)} />
        {shown.map((currency) => {
          const totals = { pending: 0, approved: 0, paid: 0 };
          for (const row of money) {
            if (row.currency.trim() !== currency) continue;
            totals[row.status] = Number(row.total);
          }
          const net = sales.find((row) => row.currency.trim() === currency)?.net ?? 0;
          return (
            <div key={currency} className="contents">
              <Stat label={`Attributed sales ${currency}`} value={formatMoney(Number(net), currency)} />
              <Stat label={`Pending ${currency}`} value={formatMoney(totals.pending, currency)} />
              <Stat label={`Approved ${currency}`} value={formatMoney(totals.approved, currency)} />
              <Stat label={`Paid ${currency}`} value={formatMoney(totals.paid, currency)} />
            </div>
          );
        })}
      </div>
      <h2 className="text-lg font-medium">Active campaigns</h2>
      {rows.filter((row) => row.assignment.status === "joined" || row.assignment.status === "invited").length === 0 ? (
        <OpenCampaigns exclude={rows.map((row) => row.campaign.id)} />
      ) : rows.map((row) => (
        <Link key={row.assignment.id} href={`/app/campaigns/${row.campaign.id}`} className="block">
          <Card className="hover:border-accent/50">
            <div className="flex items-center justify-between gap-3">
              <div>
                <p className="card-copy">{row.campaign.title}</p>
                <p className="card-copy text-sm text-muted">{row.code?.code ?? row.campaign.productName}</p>
              </div>
              <div className="flex flex-col items-end gap-1">
                <Badge>{kindBadge(row.campaign.kind)}</Badge>
                <Badge tone={row.assignment.status === "joined" ? "green" : "amber"}>{row.assignment.status}</Badge>
              </div>
            </div>
          </Card>
        </Link>
      ))}
    </div>
  );
}

async function OpenCampaigns({ exclude }: { exclude: string[] }) {
  const open = await db.select().from(campaigns).where(and(
    eq(campaigns.status, "active"),
    eq(campaigns.openEnrollment, true),
    ...(exclude.length ? [notInArray(campaigns.id, exclude)] : []),
  ));
  if (open.length === 0) return <Empty title="No campaigns yet" body="Open YAS campaigns you can join will show up here." />;
  return (
    <div className="space-y-3">
      {open.map((campaign) => (
        <Link key={campaign.id} href={`/app/campaigns/${campaign.id}`} className="block">
          <Card>
            <p className="card-copy">{campaign.title}</p>
            <p className="card-copy text-sm text-muted">{campaign.productName} · {campaign.currency.trim()}</p>
            <div className="mt-2 flex flex-wrap gap-2">
              <Badge>{kindBadge(campaign.kind)}</Badge>
              <Badge>Open</Badge>
            </div>
          </Card>
        </Link>
      ))}
    </div>
  );
}
