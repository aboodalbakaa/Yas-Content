import { desc } from "drizzle-orm";
import { db } from "@/db";
import { brandPartners } from "@/db/schema";
import { normalizeCode } from "@/lib/codes";
import { slugify } from "@/lib/slug";
import { requireApiRole } from "@/server/auth/guards";
import { handle, json, readJson } from "@/server/http";
import { brandSchema } from "@/server/schemas";

export const GET = handle(async () => {
  await requireApiRole("admin");
  const brands = await db.select().from(brandPartners).orderBy(desc(brandPartners.createdAt));
  return json({ brands });
});

export const POST = handle(async (req) => {
  const session = await requireApiRole("admin");
  const body = await readJson(req, brandSchema);
  const [brand] = await db
    .insert(brandPartners)
    .values({
      name: body.name,
      slug: slugify(body.slug || body.name),
      website: body.website || null,
      logoUrl: body.logoUrl || null,
      contactName: body.contactName,
      contactEmail: body.contactEmail || null,
      status: body.status ?? "active",
      currency: body.currency.toUpperCase(),
      defaultYasRateBps: body.defaultYasRateBps,
      masterDiscountCode: normalizeCode(body.masterDiscountCode),
      masterAffiliateUrl: body.masterAffiliateUrl || null,
      notes: body.notes,
      createdById: session.user.id,
    })
    .returning();
  return json({ brand }, 201);
});
