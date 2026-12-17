import { desc, eq } from "drizzle-orm";
import { Card, Empty } from "@/components/ui";
import { db } from "@/db";
import { notifications } from "@/db/schema";
import { requireRole } from "@/server/auth/guards";

export default async function NotificationsPage() {
  const session = await requireRole("influencer");
  const items = await db.select().from(notifications).where(eq(notifications.userId, session.user.id)).orderBy(desc(notifications.createdAt));
  return (
    <div className="space-y-3">
      <h1 className="text-2xl font-semibold">Notifications</h1>
      {items.length === 0 ? <Empty title="You're caught up" body="Invites and payout updates appear here." /> : items.map((item) => (
        <Card key={item.id}><p className="font-medium">{item.title}</p><p className="text-sm text-white/60">{item.body}</p></Card>
      ))}
    </div>
  );
}
