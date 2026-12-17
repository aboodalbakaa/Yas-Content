import { eq } from "drizzle-orm";
import { db } from "@/db";
import { influencerProfiles } from "@/db/schema";
import { ApiError } from "@/lib/errors";
import { requireApiRole } from "@/server/auth/guards";
import { handle, json } from "@/server/http";

export const POST = handle<{ params: Promise<{ id: string }> }>(async (_req, ctx) => {
  await requireApiRole("admin");
  const { id } = await ctx.params;
  const profile = await db.query.influencerProfiles.findFirst({ where: eq(influencerProfiles.id, id) });
  if (!profile) throw new ApiError(404, "not_found", "Creator not found");
  if (!profile.onboardingCompletedAt) {
    await db.update(influencerProfiles).set({ onboardingCompletedAt: new Date(), updatedAt: new Date() }).where(eq(influencerProfiles.id, id));
  }
  return json({ ok: true });
});
