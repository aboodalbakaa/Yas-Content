import { z } from "zod";
import { requireApiRole } from "@/server/auth/guards";
import { handle, json, readJson } from "@/server/http";
import { markPayoutsPaid } from "@/server/services/ledger";

export const POST = handle(async (req) => {
  const session = await requireApiRole("admin");
  const body = await readJson(req, z.object({
    entryIds: z.array(z.string().uuid()).min(1),
    payoutReference: z.string().min(1).max(80),
  }));
  return json(await markPayoutsPaid({ ...body, adminId: session.user.id }));
});
