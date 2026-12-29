import { eq } from "drizzle-orm";
import { db } from "@/db";
import { brandPartners } from "@/db/schema";
import { normalizeCode } from "@/lib/codes";
import { ApiError } from "@/lib/errors";
import { slugify } from "@/lib/slug";
import { requireApiRole } from "@/server/auth/guards";
import { handle, json, readJson } from "@/server/http";
import { brandSchema } from "@/server/schemas";

async function load(id: string) {
  const brand = await db.query.brandPartners.findFirst({ where: eq(brandPartners.id, id) });
  if (!brand) throw new ApiError(404, "not_found", "Brand not found");
  return brand;
}

export const GET = handle<{ params: Promise<{ id: string }> }>(async (_req, ctx) => {
  await requireApiRole("admin");
  const { id } = await ctx.params;
  return json({ brand: await load(id) });
});

export const PATCH = handle<{ params: Promise<{ id: string }> }>(async (req, ctx) => {
  await requireApiRole("admin");
  const { id } = await ctx.params;
  await load(id);
  const body = await readJson(req, brandSchema.partial());
  const [brand] = await db
    .update(brandPartners)
    .set({
      ...("name" in body ? { name: body.name } : {}),
      ...("slug" in body && body.slug ? { slug: slugify(body.slug) } : {}),
      ...("website" in body ? { website: body.website || null } : {}),
      ...("contactName" in body ? { contactName: body.contactName } : {}),
      ...("contactEmail" in body ? { contactEmail: body.contactEmail || null } : {}),
      ...("status" in body ? { status: body.status } : {}),
      ...("currency" in body && body.currency ? { currency: body.currency.toUpperCase() } : {}),
      ...("defaultYasRateBps" in body ? { defaultYasRateBps: body.defaultYasRateBps } : {}),
      ...("masterDiscountCode" in body && body.masterDiscountCode
        ? { masterDiscountCode: normalizeCode(body.masterDiscountCode) }
        : {}),
      ...("masterAffiliateUrl" in body ? { masterAffiliateUrl: body.masterAffiliateUrl || null } : {}),
      ...("notes" in body ? { notes: body.notes } : {}),
      updatedAt: new Date(),
    })
    .where(eq(brandPartners.id, id))
    .returning();
  return json({ brand });
});
