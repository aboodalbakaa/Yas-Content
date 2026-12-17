import { z } from "zod";
import { requireApiRole } from "@/server/auth/guards";
import { handle, json, readJson } from "@/server/http";
import { approvePayouts } from "@/server/services/ledger";

export const POST = handle(async (req) => {
  const session = await requireApiRole("admin");
  const body = await readJson(req, z.object({
    entryIds: z.array(z.string().uuid()).optional(),
    allEligible: z.boolean().optional(),
  }));
  return json(await approvePayouts({ ...body, adminId: session.user.id }));
});
