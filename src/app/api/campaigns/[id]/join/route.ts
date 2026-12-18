import { clientAddress } from "@/lib/http-url";
import { rateLimit } from "@/lib/rate-limit";
import { joinCampaign } from "@/server/services/assignments";
import { requireApiRole } from "@/server/auth/guards";
import { handle, json } from "@/server/http";

export const POST = handle<{ params: Promise<{ id: string }> }>(async (req, ctx) => {
  const session = await requireApiRole("influencer");
  await rateLimit(`join:${session.user.id}:${clientAddress(req.headers.get("x-forwarded-for"))}`, 30, "1 h");
  const { id } = await ctx.params;
  return json(await joinCampaign(id, session.user.id));
});
