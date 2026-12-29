import "server-only";
import { and, eq, inArray, isNull } from "drizzle-orm";
import { db, type Tx } from "@/db";
import { users } from "@/db/schema";
import { notifications } from "@/db/schema/notifications";

type Note = {
  userId: string;
  type: (typeof notifications.$inferInsert)["type"];
  title: string;
  body?: string;
  href?: string;
};

export async function notify(note: Note, tx: Tx | typeof db = db) {
  await tx.insert(notifications).values(note);
}

export async function notifyAdmins(note: Omit<Note, "userId">, tx: Tx | typeof db = db) {
  const admins = await tx.select({ id: users.id }).from(users).where(eq(users.role, "admin"));
  if (!admins.length) return;
  await tx.insert(notifications).values(admins.map((admin) => ({ ...note, userId: admin.id })));
}

export async function markNotificationsRead(userId: string, ids?: string[], all?: boolean) {
  if (all) {
    const updated = await db
      .update(notifications)
      .set({ readAt: new Date() })
      .where(and(eq(notifications.userId, userId), isNull(notifications.readAt)))
      .returning({ id: notifications.id });
    return updated.length;
  }
  if (!ids?.length) return 0;
  const updated = await db
    .update(notifications)
    .set({ readAt: new Date() })
    .where(and(eq(notifications.userId, userId), inArray(notifications.id, ids)))
    .returning({ id: notifications.id });
  return updated.length;
}
