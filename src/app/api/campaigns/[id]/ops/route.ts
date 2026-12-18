import { requireApiRole } from "@/server/auth/guards";
import { handle, json } from "@/server/http";
import { updateAssignmentOps } from "@/server/services/proofs";

export const POST = handle<{ params: Promise<{ id: string }> }>(async (req, ctx) => {
  const session = await requireApiRole("influencer");
  const { id } = await ctx.params;
  const body = await req.json().catch(() => ({}));
  return json(await updateAssignmentOps({
    campaignId: id,
    userId: session.user.id,
    shippingStatus: typeof body?.shippingStatus === "string" ? body.shippingStatus : undefined,
    checkedIn: typeof body?.checkedIn === "boolean" ? body.checkedIn : undefined,
  }));
});
