import { requireApiRole } from "@/server/auth/guards";
import { handle, json, readJson } from "@/server/http";
import { proofSchema } from "@/server/schemas";
import { submitDeliverable } from "@/server/services/proofs";

export const POST = handle<{ params: Promise<{ id: string }> }>(async (req, ctx) => {
  const session = await requireApiRole("influencer");
  const { id } = await ctx.params;
  const body = await readJson(req, proofSchema);
  return json(await submitDeliverable({ campaignId: id, userId: session.user.id, ...body }), 201);
});
