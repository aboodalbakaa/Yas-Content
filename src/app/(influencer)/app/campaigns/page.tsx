import { and, eq, notInArray } from "drizzle-orm";
import Link from "next/link";
import { Badge, Card, Empty } from "@/components/ui";
import { db } from "@/db";
import { campaigns } from "@/db/schema";
import { campaignAssignments, influencerProfiles } from "@/db/schema/influencers";
import { kindBadge } from "@/lib/yas-ops";
import { requireRole } from "@/server/auth/guards";

export default async function CampaignsPage({ searchParams }: { searchParams: Promise<{ tab?: string }> }) {
  const { tab = "open" } = await searchParams;
  const session = await requireRole("influencer");
  const profile = await db.query.influencerProfiles.findFirst({ where: eq(influencerProfiles.userId, session.user.id) });
  if (!profile) return null;
  const rows = await db
    .select({ assignment: campaignAssignments, campaign: campaigns })
    .from(campaignAssignments)
    .innerJoin(campaigns, eq(campaignAssignments.campaignId, campaigns.id))
    .where(eq(campaignAssignments.influencerId, profile.id));
  const joinedIds = rows.filter((row) => row.assignment.status === "joined" || row.assignment.status === "completed").map((row) => row.campaign.id);
  const open = await db.select().from(campaigns).where(and(
    eq(campaigns.status, "active"),
    eq(campaigns.openEnrollment, true),
    ...(joinedIds.length ? [notInArray(campaigns.id, joinedIds)] : []),
  ));
  const groups = {
    open,
    invited: rows.filter((row) => row.assignment.status === "invited"),
    active: rows.filter((row) => row.assignment.status === "joined"),
    past: rows.filter((row) => ["declined", "removed", "completed"].includes(row.assignment.status) || row.campaign.status === "ended"),
  };
  const tabKey = tab === "invited" || tab === "active" || tab === "past" || tab === "open" ? tab : "open";
  return (
    <div className="space-y-4">
      <h1 className="h-app">Campaigns</h1>
      <div className="flex flex-wrap gap-2 text-sm">
        {(["open", "invited", "active", "past"] as const).map((key) => (
          <Link key={key} href={`/app/campaigns?tab=${key}`} aria-current={tabKey === key ? "page" : undefined} className={`inline-flex min-h-11 items-center rounded-[6px] px-3 ${tabKey === key ? "bg-accent text-accent-fg" : "bg-card"}`}>{key === "open" ? "Discover" : key}</Link>
        ))}
      </div>
      {tabKey === "open" ? (
        open.length === 0 ? <Empty title="No open campaigns" body="Active YAS campaigns you can join will show up here." /> : open.map((campaign) => (
          <Link key={campaign.id} href={`/app/campaigns/${campaign.id}`} className="block"><Card><p className="card-copy">{campaign.title}</p><p className="card-copy text-sm text-muted">{campaign.productName} · {campaign.currency.trim()} · {campaign.customerDiscountPct}% off</p><div className="mt-2 flex flex-wrap gap-2"><Badge>{kindBadge(campaign.kind)}</Badge><Badge>Open</Badge></div></Card></Link>
        ))
      ) : groups[tabKey].length === 0 ? <Empty title="Nothing in this tab" body="Invites from YAS show up here. Open campaigns are under Discover." /> : groups[tabKey].map((row) => (
        <Link key={row.assignment.id} href={`/app/campaigns/${row.campaign.id}`} className="block"><Card><p className="card-copy">{row.campaign.title}</p><div className="mt-2 flex flex-wrap gap-2"><Badge>{kindBadge(row.campaign.kind)}</Badge><Badge>{row.assignment.status}</Badge></div></Card></Link>
      ))}
    </div>
  );
}
