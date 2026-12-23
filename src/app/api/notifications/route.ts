import { desc, eq } from "drizzle-orm";
import { db } from "@/db";
import { notifications } from "@/db/schema";
import { requireApiRole } from "@/server/auth/guards";
import { handle, json } from "@/server/http";

export const GET = handle(async () => {
  const session = await requireApiRole();
  const items = await db
    .select()
    .from(notifications)
    .where(eq(notifications.userId, session.user.id))
    .orderBy(desc(notifications.createdAt))
    .limit(50);
  return json({ items });
});
