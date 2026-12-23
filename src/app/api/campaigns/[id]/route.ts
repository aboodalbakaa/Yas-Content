import { eq } from "drizzle-orm";
import { db } from "@/db";
import { campaigns } from "@/db/schema";
import { normalizeCode } from "@/lib/codes";
import { ApiError } from "@/lib/errors";
import { slugify } from "@/lib/slug";
import { requireApiRole } from "@/server/auth/guards";
import { handle, json, readJson } from "@/server/http";
import { campaignSchema } from "@/server/schemas";

export const GET = handle<{ params: Promise<{ id: string }> }>(async (_req, ctx) => {
  await requireApiRole("admin");
  const { id } = await ctx.params;
  const campaign = await db.query.campaigns.findFirst({ where: eq(campaigns.id, id) });
  if (!campaign) throw new ApiError(404, "not_found", "Campaign not found");
  return json({ campaign });
});

export const PATCH = handle<{ params: Promise<{ id: string }> }>(async (req, ctx) => {
  await requireApiRole("admin");
  const { id } = await ctx.params;
  const existing = await db.query.campaigns.findFirst({ where: eq(campaigns.id, id) });
  if (!existing) throw new ApiError(404, "not_found", "Campaign not found");
  const body = await readJson(req, campaignSchema.partial());
  const [campaign] = await db
    .update(campaigns)
    .set({
      ...(body.title ? { title: body.title } : {}),
      ...(body.slug ? { slug: slugify(body.slug) } : {}),
      ...(body.productName ? { productName: body.productName } : {}),
      ...(body.productUrl ? { productUrl: body.productUrl } : {}),
      ...(body.productImageUrl !== undefined ? { productImageUrl: body.productImageUrl } : {}),
      ...(body.brief ? { brief: body.brief } : {}),
      ...(body.keyMessages ? { keyMessages: body.keyMessages } : {}),
      ...(body.dos ? { dos: body.dos } : {}),
      ...(body.donts ? { donts: body.donts } : {}),
      ...(body.platforms ? { platforms: body.platforms } : {}),
      ...(body.status ? { status: body.status } : {}),
      ...(body.yasRateBps !== undefined ? { yasRateBps: body.yasRateBps } : {}),
      ...(body.influencerSplitBps !== undefined ? { influencerSplitBps: body.influencerSplitBps } : {}),
      ...(body.customerDiscountPct !== undefined ? { customerDiscountPct: body.customerDiscountPct } : {}),
      ...(body.masterDiscountCode ? { masterDiscountCode: normalizeCode(body.masterDiscountCode) } : {}),
      ...(body.destinationUrlTemplate ? { destinationUrlTemplate: body.destinationUrlTemplate } : {}),
      ...(body.holdDays !== undefined ? { holdDays: body.holdDays } : {}),
      updatedAt: new Date(),
    })
    .where(eq(campaigns.id, id))
    .returning();
  return json({ campaign });
});
