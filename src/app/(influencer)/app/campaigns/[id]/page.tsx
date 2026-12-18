import { and, eq } from "drizzle-orm";
import { notFound } from "next/navigation";
import { CopyBlock, JoinActions, OriginLink } from "@/components/influencer-actions";
import { Badge, Card } from "@/components/ui";
import { db } from "@/db";
import { campaigns, contentSubmissions, kpiSnapshots } from "@/db/schema";
import { campaignAssignments, influencerCodes, influencerProfiles } from "@/db/schema/influencers";
import { bpsToPercent } from "@/lib/money";
import { requireRole } from "@/server/auth/guards";

export default async function CampaignDetail({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const session = await requireRole("influencer");
  const profile = await db.query.influencerProfiles.findFirst({ where: eq(influencerProfiles.userId, session.user.id) });
  if (!profile) notFound();
  const campaign = await db.query.campaigns.findFirst({ where: eq(campaigns.id, id) });
  if (!campaign) notFound();
  const assignment = await db.query.campaignAssignments.findFirst({
    where: and(eq(campaignAssignments.campaignId, id), eq(campaignAssignments.influencerId, profile.id)),
  });
  const open = campaign.status === "active" && campaign.openEnrollment;
  if (!assignment && !open) notFound();
  const code = assignment ? await db.query.influencerCodes.findFirst({ where: eq(influencerCodes.assignmentId, assignment.id) }) : null;
  const submissions = assignment ? await db.select().from(contentSubmissions).where(eq(contentSubmissions.assignmentId, assignment.id)) : [];
  const kpis = await db.select().from(kpiSnapshots).where(and(eq(kpiSnapshots.campaignId, id), eq(kpiSnapshots.influencerId, profile.id)));
  const views = kpis.reduce((sum, row) => sum + row.views, 0);
  const likes = kpis.reduce((sum, row) => sum + row.likes, 0);
  return (
    <div className="space-y-4">
      <div>
        <Badge>{assignment?.status ?? "open"}</Badge>
        <h1 className="mt-2 h-app">{campaign.title}</h1>
        <p className="text-muted">{campaign.productName} · {campaign.customerDiscountPct}% off · you earn {bpsToPercent(code?.influencerSplitBps ?? assignment?.influencerSplitBpsOverride ?? campaign.influencerSplitBps)} of YAS commission</p>
      </div>
      <Card>
        <p className="whitespace-pre-wrap text-sm leading-6 text-ink">{campaign.brief}</p>
        <p className="mt-3 text-sm"><span className="text-positive">Do:</span> {campaign.dos.join(" · ")}</p>
        <p className="text-sm"><span className="text-negative">Don&apos;t:</span> {campaign.donts.join(" · ")}</p>
      </Card>
      <JoinActions campaignId={campaign.id} joined={assignment?.status === "joined"} />
      {code ? (
        <div className="space-y-3">
          {code.provisionedInStoreAt ? <Badge tone="green">Code active</Badge> : <Badge tone="amber">Code being activated</Badge>}
          <CopyBlock label="Your code" value={code.code} />
          <OriginLink path={`/r/${code.code}`} label="Tracking link" />
          <p className="text-xs text-faint">Linked to master code {code.masterDiscountCode}. Clicks {code.clickCount}. Orders are the attributed sales on this code.</p>
        </div>
      ) : null}
      <Card>
        <p className="text-sm text-muted">Post views {views.toLocaleString()} · likes {likes.toLocaleString()}</p>
        <ul className="mt-3 space-y-2 text-sm">
          {submissions.map((submission) => <li key={submission.id}>{submission.title ?? submission.platform} · {submission.status}</li>)}
          {submissions.length === 0 ? <li className="text-faint">No submissions yet. Use the studio to draft one.</li> : null}
        </ul>
      </Card>
    </div>
  );
}
