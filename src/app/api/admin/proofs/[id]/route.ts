import { requireApiRole } from "@/server/auth/guards";
import { handle, json } from "@/server/http";
import { reviewProof } from "@/server/services/proofs";

export const POST = handle<{ params: Promise<{ id: string }> }>(async (req, ctx) => {
  await requireApiRole("admin");
  const { id } = await ctx.params;
  const body = await req.json().catch(() => ({}));
  return json(await reviewProof(id, String(body?.status ?? "")));
});
