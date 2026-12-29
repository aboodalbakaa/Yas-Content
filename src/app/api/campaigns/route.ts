import { randomBytes } from "crypto";
import { desc, eq } from "drizzle-orm";
import { db } from "@/db";
import { brandPartners, campaigns } from "@/db/schema";
import { ApiError } from "@/lib/errors";
import { normalizeCode } from "@/lib/codes";
import { slugify } from "@/lib/slug";
import { requireApiRole } from "@/server/auth/guards";
import { handle, json, readJson } from "@/server/http";
import { campaignSchema } from "@/server/schemas";

export const GET = handle(async () => {
  await requireApiRole("admin");
  const rows = await db.select().from(campaigns).orderBy(desc(campaigns.createdAt));
  return json({ campaigns: rows });
});

export const POST = handle(async (req) => {
  const session = await requireApiRole("admin");
  const body = await readJson(req, campaignSchema);
  const brand = await db.query.brandPartners.findFirst({ where: eq(brandPartners.id, body.brandPartnerId) });
  if (!brand) throw new ApiError(400, "invalid_request", "Brand not found");
  const [campaign] = await db
    .insert(campaigns)
    .values({
      brandPartnerId: brand.id,
      title: body.title,
      slug: slugify(body.slug || body.title),
      productName: body.productName,
      productUrl: body.productUrl,
      productImageUrl: body.productImageUrl,
      brief: body.brief,
      keyMessages: body.keyMessages,
      dos: body.dos,
      donts: body.donts,
      platforms: body.platforms,
      status: body.status ?? "draft",
      kind: body.kind ?? "affiliate",
      recapToken: randomBytes(24).toString("hex"),
      eventCity: body.eventCity || null,
      shippingNote: body.shippingNote || null,
      openEnrollment: body.openEnrollment ?? true,
      currency: brand.currency,
      yasRateBps: body.yasRateBps ?? brand.defaultYasRateBps,
      influencerSplitBps: body.influencerSplitBps,
      customerDiscountPct: body.customerDiscountPct,
      masterDiscountCode: normalizeCode(body.masterDiscountCode || brand.masterDiscountCode),
      destinationUrlTemplate: body.destinationUrlTemplate,
      holdDays: body.holdDays ?? 30,
      startsAt: body.startsAt ? new Date(body.startsAt) : null,
      endsAt: body.endsAt ? new Date(body.endsAt) : null,
      createdById: session.user.id,
    })
    .returning();
  return json({ campaign }, 201);
});
