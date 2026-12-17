import { and, eq } from "drizzle-orm";
import { notFound } from "next/navigation";
import { CopyBlock, JoinActions } from "@/components/influencer-actions";
import { Badge, Card } from "@/components/ui";
import { db } from "@/db";
import { campaigns, contentSubmissions, kpiSnapshots } from "@/db/schema";
import { campaignAssignments, influencerCodes, influencerProfiles } from "@/db/schema/influencers";
import { bpsToPercent } from "@/lib/money";
import { trackingUrl } from "@/lib/tracking";
import { requireRole } from "@/server/auth/guards";

export default async function CampaignDetail({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const session = await requireRole("influencer");
  const profile = await db.query.influencerProfiles.findFirst({ where: eq(influencerProfiles.userId, session.user.id) });
  if (!profile) notFound();
  const assignment = await db.query.campaignAssignments.findFirst({
    where: and(eq(campaignAssignments.campaignId, id), eq(campaignAssignments.influencerId, profile.id)),
  });
  if (!assignment) notFound();
  const campaign = await db.query.campaigns.findFirst({ where: eq(campaigns.id, id) });
  if (!campaign) notFound();
  const code = await db.query.influencerCodes.findFirst({ where: eq(influencerCodes.assignmentId, assignment.id) });
  const submissions = await db.select().from(contentSubmissions).where(eq(contentSubmissions.assignmentId, assignment.id));
  const kpis = await db.select().from(kpiSnapshots).where(and(eq(kpiSnapshots.campaignId, id), eq(kpiSnapshots.influencerId, profile.id)));
  const views = kpis.reduce((sum, row) => sum + row.views, 0);
  const likes = kpis.reduce((sum, row) => sum + row.likes, 0);
  const appUrl = process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3000";
  return (
    <div className="space-y-4">
      <div>
        <Badge>{assignment.status}</Badge>
        <h1 className="mt-2 text-2xl font-semibold">{campaign.title}</h1>
        <p className="text-white/60">{campaign.productName} · {campaign.customerDiscountPct}% off · you earn {bpsToPercent(code?.influencerSplitBps ?? assignment.influencerSplitBpsOverride ?? campaign.influencerSplitBps)} of YAS commission</p>
      </div>
      <Card>
        <p className="whitespace-pre-wrap text-sm leading-6 text-white/80">{campaign.brief}</p>
        <p className="mt-3 text-sm"><span className="text-emerald-300">Do:</span> {campaign.dos.join(" · ")}</p>
        <p className="text-sm"><span className="text-red-300">Don&apos;t:</span> {campaign.donts.join(" · ")}</p>
      </Card>
      <JoinActions campaignId={campaign.id} joined={assignment.status === "joined"} />
      {code ? (
        <div className="space-y-3">
          {code.provisionedInStoreAt ? <Badge tone="green">Code active</Badge> : <Badge tone="amber">Code being activated</Badge>}
          <CopyBlock label="Your code" value={code.code} />
          <CopyBlock label="Tracking link" value={trackingUrl(appUrl, code.code)} />
          <p className="text-xs text-white/45">Linked to master code {code.masterDiscountCode}. Clicks {code.clickCount}.</p>
        </div>
      ) : null}
      <Card>
        <p className="text-sm text-white/60">Post views {views.toLocaleString()} · likes {likes.toLocaleString()}</p>
        <ul className="mt-3 space-y-2 text-sm">
          {submissions.map((submission) => <li key={submission.id}>{submission.title ?? submission.platform} · {submission.status}</li>)}
          {submissions.length === 0 ? <li className="text-white/45">No submissions yet. Use the studio to draft one.</li> : null}
        </ul>
      </Card>
    </div>
  );
}
