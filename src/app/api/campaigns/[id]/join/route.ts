import { joinCampaign } from "@/server/services/assignments";
import { requireApiRole } from "@/server/auth/guards";
import { handle, json } from "@/server/http";

export const POST = handle<{ params: Promise<{ id: string }> }>(async (_req, ctx) => {
  const session = await requireApiRole("influencer");
  const { id } = await ctx.params;
  return json(await joinCampaign(id, session.user.id));
});
