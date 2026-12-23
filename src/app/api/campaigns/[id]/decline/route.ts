import { z } from "zod";
import { declineCampaign } from "@/server/services/assignments";
import { requireApiRole } from "@/server/auth/guards";
import { handle, json, readJson } from "@/server/http";

export const POST = handle<{ params: Promise<{ id: string }> }>(async (req, ctx) => {
  const session = await requireApiRole("influencer");
  const { id } = await ctx.params;
  const body = await readJson(req, z.object({ reason: z.string().max(300).optional() }).optional().default({}));
  return json(await declineCampaign(id, session.user.id, body.reason));
});
