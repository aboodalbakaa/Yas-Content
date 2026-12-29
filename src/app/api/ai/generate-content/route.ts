import { and, eq } from "drizzle-orm";
import { db } from "@/db";
import { campaigns } from "@/db/schema";
import { campaignAssignments, influencerCodes, influencerProfiles } from "@/db/schema/influencers";
import { generateRequestSchema } from "@/lib/ai/schema";
import { generateContent } from "@/lib/ai/gemini";
import { ApiError } from "@/lib/errors";
import { rateLimit } from "@/lib/rate-limit";
import { clientAddress } from "@/lib/http-url";
import { requireApiRole } from "@/server/auth/guards";
import { handle, readJson } from "@/server/http";
import { NextResponse } from "next/server";

export const POST = handle(async (req) => {
  const session = await requireApiRole();
  const ip = clientAddress(req.headers.get("x-forwarded-for"));
  await rateLimit(`ai:${session.user.id}`, 8, "1 m");
  await rateLimit(`ai-ip:${ip}`, 20, "1 h");
  const body = await readJson(req, generateRequestSchema);
  const campaign = await db.query.campaigns.findFirst({ where: eq(campaigns.id, body.campaignId) });
  if (!campaign) throw new ApiError(404, "not_found", "Campaign not found");

  let code: string | null = null;
  let handle = "creator";
  let niches: string[] = [];
  if (session.user.role === "influencer") {
    const profile = await db.query.influencerProfiles.findFirst({
      where: eq(influencerProfiles.userId, session.user.id),
    });
    if (!profile) throw new ApiError(404, "not_found", "Campaign not found");
    if (!profile.onboardingCompletedAt) throw new ApiError(403, "forbidden", "Finish your profile before using the studio");
    if (profile.deskStatus !== "approved") throw new ApiError(403, "forbidden", "The studio opens after YAS approves your profile");
    await rateLimit(`ai-day:${session.user.id}`, 8, "1 h");
    const assignment = await db.query.campaignAssignments.findFirst({
      where: and(eq(campaignAssignments.campaignId, campaign.id), eq(campaignAssignments.influencerId, profile.id), eq(campaignAssignments.status, "joined")),
    });
    if (!assignment) throw new ApiError(404, "not_found", "Campaign not found");
    const issued = await db.query.influencerCodes.findFirst({ where: eq(influencerCodes.assignmentId, assignment.id) });
    code = issued?.code ?? null;
    handle = profile.handle;
    niches = profile.niches;
  } else {
    await rateLimit(`ai-day:${session.user.id}`, 20, "1 h");
  }

  const result = await generateContent(
    body,
    {
      id: campaign.id,
      title: campaign.title,
      productName: campaign.productName,
      productUrl: campaign.productUrl,
      brief: campaign.brief,
      keyMessages: campaign.keyMessages,
      dos: campaign.dos,
      donts: campaign.donts,
      customerDiscountPct: campaign.customerDiscountPct,
    },
    { handle, niches, code },
  );

  return NextResponse.json(
    { source: result.source, model: result.model, platform: body.platform, format: body.format, ...result.draft, code },
    { headers: { "x-ai-source": result.source } },
  );
});
