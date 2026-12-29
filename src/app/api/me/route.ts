import { eq } from "drizzle-orm";
import { db } from "@/db";
import { influencerProfiles } from "@/db/schema";
import { deleteOwnAccount } from "@/server/services/profiles";
import { requireApiRole } from "@/server/auth/guards";
import { handle, json } from "@/server/http";

export const GET = handle(async () => {
  const session = await requireApiRole();
  const profile = await db.query.influencerProfiles.findFirst({
    where: eq(influencerProfiles.userId, session.user.id),
  });
  return json({ user: session.user, profile: profile ?? null });
});

export const DELETE = handle(async () => {
  const session = await requireApiRole();
  await deleteOwnAccount(session.user.id);
  return new Response(null, { status: 204 });
});
