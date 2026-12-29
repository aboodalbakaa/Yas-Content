import { eq } from "drizzle-orm";
import { z } from "zod";
import { db } from "@/db";
import { contentSubmissions } from "@/db/schema";
import { influencerProfiles } from "@/db/schema/influencers";
import { ApiError } from "@/lib/errors";
import { requireApiRole } from "@/server/auth/guards";
import { handle, json, readJson } from "@/server/http";
import { notify } from "@/server/services/notifications";

const influencerPatch = z.object({
  title: z.string().optional(),
  script: z.string().optional(),
  caption: z.string().optional(),
  postUrl: z.string().url().optional(),
  submit: z.boolean().optional(),
});

const adminPatch = z.object({
  status: z.enum(["approved", "changes_requested", "rejected", "live"]),
  reviewNote: z.string().max(1000).optional(),
});

export const PATCH = handle<{ params: Promise<{ id: string }> }>(async (req, ctx) => {
  const session = await requireApiRole();
  const { id } = await ctx.params;
  const current = await db.query.contentSubmissions.findFirst({ where: eq(contentSubmissions.id, id) });
  if (!current) throw new ApiError(404, "not_found", "Submission not found");

  if (session.user.role === "admin") {
    const body = await readJson(req, adminPatch);
    if (body.status === "live" && !current.postUrl) {
      throw new ApiError(400, "invalid_request", "A live post needs a URL");
    }
    const [submission] = await db
      .update(contentSubmissions)
      .set({
        status: body.status,
        reviewNote: body.reviewNote,
        reviewedById: session.user.id,
        reviewedAt: new Date(),
        publishedAt: body.status === "live" ? new Date() : current.publishedAt,
        updatedAt: new Date(),
      })
      .where(eq(contentSubmissions.id, id))
      .returning();
    const profile = await db.query.influencerProfiles.findFirst({
      where: eq(influencerProfiles.id, current.influencerId),
    });
    if (profile) {
      await notify({
        userId: profile.userId,
        type: "submission_review",
        title: `Submission ${body.status.replaceAll("_", " ")}`,
        body: body.reviewNote,
        href: `/app/campaigns/${current.campaignId}`,
      });
    }
    return json({ submission });
  }

  const profile = await db.query.influencerProfiles.findFirst({
    where: eq(influencerProfiles.userId, session.user.id),
  });
  if (!profile || profile.id !== current.influencerId) throw new ApiError(404, "not_found", "Submission not found");
  if (current.status !== "draft" && current.status !== "changes_requested") {
    throw new ApiError(409, "conflict", "This submission can no longer be edited");
  }
  const body = await readJson(req, influencerPatch);
  const [submission] = await db
    .update(contentSubmissions)
    .set({
      title: body.title ?? current.title,
      script: body.script ?? current.script,
      caption: body.caption ?? current.caption,
      postUrl: body.postUrl ?? current.postUrl,
      status: body.submit ? "submitted" : current.status,
      submittedAt: body.submit ? new Date() : current.submittedAt,
      updatedAt: new Date(),
    })
    .where(eq(contentSubmissions.id, id))
    .returning();
  return json({ submission });
});
