import { eq } from "drizzle-orm";
import { db } from "@/db";
import { influencerCodes, influencerProfiles } from "@/db/schema";
import { csvCell } from "@/lib/payout-csv";
import { requireApiRole } from "@/server/auth/guards";
import { handle } from "@/server/http";

export const GET = handle<{ params: Promise<{ id: string }> }>(async (_req, ctx) => {
  await requireApiRole("admin");
  const { id } = await ctx.params;
  const rows = await db
    .select({
      code: influencerCodes.code,
      handle: influencerProfiles.handle,
      discount: influencerCodes.customerDiscountPct,
      master: influencerCodes.masterDiscountCode,
    })
    .from(influencerCodes)
    .innerJoin(influencerProfiles, eq(influencerCodes.influencerId, influencerProfiles.id))
    .where(eq(influencerCodes.campaignId, id));
  const csv = [
    "code,influencer_handle,customer_discount_pct,master_code",
    ...rows.map((row) => [row.code, row.handle, String(row.discount), row.master].map(csvCell).join(",")),
  ].join("\n");
  return new Response(csv, {
    headers: {
      "content-type": "text/csv; charset=utf-8",
      "content-disposition": `attachment; filename="codes-${id}.csv"`,
    },
  });
});
