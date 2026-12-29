import { z } from "zod";
import { assignInfluencers } from "@/server/services/assignments";
import { requireApiRole } from "@/server/auth/guards";
import { handle, json, readJson } from "@/server/http";

const bodySchema = z.object({
  influencerIds: z.array(z.string().uuid()).min(1),
  influencerSplitBpsOverride: z.number().int().min(0).max(10000).optional(),
  note: z.string().max(500).optional(),
});

export const POST = handle<{ params: Promise<{ id: string }> }>(async (req, ctx) => {
  const session = await requireApiRole("admin");
  const { id } = await ctx.params;
  const body = await readJson(req, bodySchema);
  const result = await assignInfluencers({
    campaignId: id,
    influencerIds: body.influencerIds,
    invitedById: session.user.id,
    influencerSplitBpsOverride: body.influencerSplitBpsOverride,
    note: body.note,
  });
  return json(result);
});
