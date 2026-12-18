import { requireApiRole } from "@/server/auth/guards";
import { handle, json } from "@/server/http";
import { ApiError } from "@/lib/errors";
import { campaignReport } from "@/server/queries/report";

export const GET = handle<{ params: Promise<{ id: string }> }>(async (req, ctx) => {
  await requireApiRole("admin");
  const { id } = await ctx.params;
  const url = new URL(req.url);
  const report = await campaignReport(id, url.searchParams.get("from") ?? undefined, url.searchParams.get("to") ?? undefined);
  if (!report) throw new ApiError(404, "not_found", "Campaign not found");
  return json(report);
});
