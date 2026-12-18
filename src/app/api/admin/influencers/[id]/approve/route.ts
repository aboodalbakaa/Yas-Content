import { eq } from "drizzle-orm";
import { db } from "@/db";
import { influencerProfiles } from "@/db/schema";
import { ApiError } from "@/lib/errors";
import { requireApiRole } from "@/server/auth/guards";
import { handle, json } from "@/server/http";

const statuses = ["pending", "coordinator_ok", "approved", "needs_revision"] as const;

export const POST = handle<{ params: Promise<{ id: string }> }>(async (req, ctx) => {
  await requireApiRole("admin");
  const { id } = await ctx.params;
  const body = await req.json().catch(() => ({}));
  const status = typeof body?.status === "string" ? body.status : "approved";
  if (!statuses.includes(status)) throw new ApiError(400, "invalid_request", "Unknown review status");
  const profile = await db.query.influencerProfiles.findFirst({ where: eq(influencerProfiles.id, id) });
  if (!profile) throw new ApiError(404, "not_found", "Creator not found");
  await db.update(influencerProfiles).set({
    deskStatus: status,
    onboardingCompletedAt: status === "approved" ? profile.onboardingCompletedAt ?? new Date() : profile.onboardingCompletedAt,
    updatedAt: new Date(),
  }).where(eq(influencerProfiles.id, id));
  return json({ ok: true, status });
});
