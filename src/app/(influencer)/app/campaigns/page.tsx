import { eq } from "drizzle-orm";
import Link from "next/link";
import { Badge, Card, Empty } from "@/components/ui";
import { db } from "@/db";
import { campaigns } from "@/db/schema";
import { campaignAssignments, influencerProfiles } from "@/db/schema/influencers";
import { requireRole } from "@/server/auth/guards";

export default async function CampaignsPage({ searchParams }: { searchParams: Promise<{ tab?: string }> }) {
  const { tab = "invited" } = await searchParams;
  const session = await requireRole("influencer");
  const profile = await db.query.influencerProfiles.findFirst({ where: eq(influencerProfiles.userId, session.user.id) });
  if (!profile) return null;
  const rows = await db
    .select({ assignment: campaignAssignments, campaign: campaigns })
    .from(campaignAssignments)
    .innerJoin(campaigns, eq(campaignAssignments.campaignId, campaigns.id))
    .where(eq(campaignAssignments.influencerId, profile.id));
  const groups = {
    invited: rows.filter((row) => row.assignment.status === "invited"),
    active: rows.filter((row) => row.assignment.status === "joined"),
    past: rows.filter((row) => ["declined", "removed", "completed"].includes(row.assignment.status) || row.campaign.status === "ended"),
  };
  const current = groups[(tab as keyof typeof groups) in groups ? (tab as keyof typeof groups) : "invited"];
  return (
    <div className="space-y-4">
      <h1 className="h-app">Campaigns</h1>
      <div className="flex gap-2 text-sm">
        {(["invited", "active", "past"] as const).map((key) => (
          <Link key={key} href={`/app/campaigns?tab=${key}`} aria-current={tab === key ? "page" : undefined} className={`inline-flex min-h-11 items-center rounded-[6px] px-3 ${tab === key ? "bg-accent text-accent-fg" : "bg-card"}`}>{key}</Link>
        ))}
      </div>
      {current.length === 0 ? <Empty title="Nothing in this tab" body="Pushed campaigns from YAS show up as invitations." /> : current.map((row) => (
        <Link key={row.assignment.id} href={`/app/campaigns/${row.campaign.id}`}><Card><p className="font-medium">{row.campaign.title}</p><Badge>{row.assignment.status}</Badge></Card></Link>
      ))}
    </div>
  );
}
