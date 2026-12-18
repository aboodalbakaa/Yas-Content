import { and, eq } from "drizzle-orm";
import { db } from "@/db";
import { contentSubmissions } from "@/db/schema";
import { campaignAssignments, influencerProfiles } from "@/db/schema/influencers";
import { ApiError } from "@/lib/errors";
import { requireApiRole } from "@/server/auth/guards";
import { handle, json, readJson } from "@/server/http";
import { submissionSchema } from "@/server/schemas";

export const POST = handle(async (req) => {
  const session = await requireApiRole("influencer");
  const body = await readJson(req, submissionSchema);
  const profile = await db.query.influencerProfiles.findFirst({
    where: eq(influencerProfiles.userId, session.user.id),
  });
  if (!profile) throw new ApiError(404, "not_found", "Profile not found");
  const assignment = await db.query.campaignAssignments.findFirst({
    where: and(
      eq(campaignAssignments.campaignId, body.campaignId),
      eq(campaignAssignments.influencerId, profile.id),
      eq(campaignAssignments.status, "joined"),
    ),
  });
  if (!assignment) throw new ApiError(404, "not_found", "Join the campaign before submitting");
  const [submission] = await db
    .insert(contentSubmissions)
    .values({
      assignmentId: assignment.id,
      campaignId: body.campaignId,
      influencerId: profile.id,
      platform: body.platform,
      title: body.title,
      script: body.script,
      caption: body.caption,
      postUrl: body.postUrl,
      aiGenerated: body.aiGenerated,
      status: body.submit ? "submitted" : "draft",
      submittedAt: body.submit ? new Date() : null,
    })
    .returning();
  return json({ submission }, 201);
});
