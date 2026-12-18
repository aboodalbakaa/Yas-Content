import { eq } from "drizzle-orm";
import { z } from "zod";
import { db } from "@/db";
import { influencerCodes } from "@/db/schema";
import { ApiError } from "@/lib/errors";
import { requireApiRole } from "@/server/auth/guards";
import { handle, json, readJson } from "@/server/http";

const bodySchema = z.object({
  isActive: z.boolean().optional(),
  provisionedInStoreAt: z.string().datetime().nullable().optional(),
});

export const PATCH = handle<{ params: Promise<{ id: string }> }>(async (req, ctx) => {
  await requireApiRole("admin");
  const { id } = await ctx.params;
  const body = await readJson(req, bodySchema);
  const [code] = await db
    .update(influencerCodes)
    .set({
      ...(body.isActive !== undefined ? { isActive: body.isActive } : {}),
      ...(body.provisionedInStoreAt !== undefined
        ? { provisionedInStoreAt: body.provisionedInStoreAt ? new Date(body.provisionedInStoreAt) : null }
        : {}),
      updatedAt: new Date(),
    })
    .where(eq(influencerCodes.id, id))
    .returning();
  if (!code) throw new ApiError(404, "not_found", "Code not found");
  return json({ code });
});
