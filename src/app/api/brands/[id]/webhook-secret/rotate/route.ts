import { eq } from "drizzle-orm";
import { db } from "@/db";
import { brandPartners } from "@/db/schema";
import { ApiError } from "@/lib/errors";
import { brandWebhookSecret } from "@/lib/hmac";
import { getEnv } from "@/env";
import { requireApiRole } from "@/server/auth/guards";
import { handle, json } from "@/server/http";

export const POST = handle<{ params: Promise<{ id: string }> }>(async (_req, ctx) => {
  await requireApiRole("admin");
  const { id } = await ctx.params;
  const brand = await db.query.brandPartners.findFirst({ where: eq(brandPartners.id, id) });
  if (!brand) throw new ApiError(404, "not_found", "Brand not found");
  const version = brand.webhookSecretVersion + 1;
  await db.update(brandPartners).set({ webhookSecretVersion: version, updatedAt: new Date() }).where(eq(brandPartners.id, id));
  const secret = brandWebhookSecret(getEnv().WEBHOOK_SIGNING_SECRET, brand.id, version);
  return json({ secret, version });
});
