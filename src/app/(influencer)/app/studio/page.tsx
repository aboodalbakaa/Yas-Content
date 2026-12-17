import { and, eq } from "drizzle-orm";
import { StudioClient } from "@/components/influencer-actions";
import { Empty } from "@/components/ui";
import { db } from "@/db";
import { campaigns } from "@/db/schema";
import { campaignAssignments, influencerProfiles } from "@/db/schema/influencers";
import { requireRole } from "@/server/auth/guards";

export default async function StudioPage() {
  const session = await requireRole("influencer");
  const profile = await db.query.influencerProfiles.findFirst({ where: eq(influencerProfiles.userId, session.user.id) });
  if (!profile) return null;
  const rows = await db
    .select({ campaign: campaigns })
    .from(campaignAssignments)
    .innerJoin(campaigns, eq(campaignAssignments.campaignId, campaigns.id))
    .where(and(eq(campaignAssignments.influencerId, profile.id), eq(campaignAssignments.status, "joined")));
  return (
    <div className="space-y-4">
      <h1 className="text-2xl font-semibold">AI Content Studio</h1>
      <p className="text-sm text-white/60">Scripts, hooks, and captions from the campaign brief. Without a Gemini key, YAS uses a fixed template.</p>
      {rows.length === 0 ? <Empty title="Join a campaign first" body="The studio only writes for campaigns you have joined." /> : (
        <StudioClient campaigns={rows.map((row) => ({ id: row.campaign.id, title: row.campaign.title, platforms: row.campaign.platforms }))} />
      )}
    </div>
  );
}
