import { z } from "zod";
import { requireApiRole } from "@/server/auth/guards";
import { handle, json, readJson } from "@/server/http";
import { markNotificationsRead } from "@/server/services/notifications";

export const POST = handle(async (req) => {
  const session = await requireApiRole();
  const body = await readJson(req, z.object({ ids: z.array(z.string().uuid()).optional(), all: z.boolean().optional() }));
  const updated = await markNotificationsRead(session.user.id, body.ids, body.all);
  return json({ updated });
});
