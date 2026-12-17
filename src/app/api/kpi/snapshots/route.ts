import { z } from "zod";
import { db } from "@/db";
import { influencerProfiles } from "@/db/schema";
import { eq } from "drizzle-orm";
import { platforms } from "@/lib/ai/schema";
import { ApiError } from "@/lib/errors";
import { requireApiRole } from "@/server/auth/guards";
import { handle, json, readJson } from "@/server/http";
import { upsertKpi } from "@/server/services/kpi";

const bodySchema = z.object({
  influencerId: z.string().uuid().optional(),
  campaignId: z.string().uuid().optional(),
  submissionId: z.string().uuid().optional(),
  platform: z.enum(platforms),
  capturedOn: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
  followers: z.number().int().nonnegative().optional(),
  views: z.number().int().nonnegative().default(0),
  likes: z.number().int().nonnegative().default(0),
  comments: z.number().int().nonnegative().default(0),
  shares: z.number().int().nonnegative().default(0),
  saves: z.number().int().nonnegative().default(0),
  clicks: z.number().int().nonnegative().default(0),
});

export const POST = handle(async (req) => {
  const session = await requireApiRole();
  const body = await readJson(req, bodySchema);
  let influencerId = body.influencerId;
  if (session.user.role === "influencer") {
    const profile = await db.query.influencerProfiles.findFirst({
      where: eq(influencerProfiles.userId, session.user.id),
    });
    if (!profile) throw new ApiError(404, "not_found", "Profile not found");
    influencerId = profile.id;
  }
  if (!influencerId) throw new ApiError(400, "invalid_request", "influencerId is required");
  const snapshot = await upsertKpi({
    influencerId,
    campaignId: body.campaignId,
    submissionId: body.submissionId,
    platform: body.platform,
    capturedOn: body.capturedOn,
    followers: body.followers,
    views: body.views,
    likes: body.likes,
    comments: body.comments,
    shares: body.shares,
    saves: body.saves,
    clicks: body.clicks,
    source: "manual",
  });
  return json({ snapshot });
});
