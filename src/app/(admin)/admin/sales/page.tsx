import { desc } from "drizzle-orm";
import { SalesImport } from "@/components/admin-forms";
import { Badge, Card } from "@/components/ui";
import { db } from "@/db";
import { brandPartners, salesEvents } from "@/db/schema";
import { requireRole } from "@/server/auth/guards";

export default async function SalesPage() {
  await requireRole("admin");
  const brands = await db.select().from(brandPartners);
  const events = await db.select().from(salesEvents).orderBy(desc(salesEvents.occurredAt)).limit(40);
  const review = events.filter((event) => event.attributionStatus === "needs_review");
  return (
    <div className="space-y-5">
      <h1 className="text-2xl font-semibold">Sales</h1>
      <Card><SalesImport brands={brands.map((brand) => ({ id: brand.id, name: brand.name }))} /></Card>
      <h2 className="font-medium">Needs review</h2>
      {review.length === 0 ? <p className="text-sm text-white/50">Queue is clear.</p> : review.map((event) => <Card key={event.id}><p>{event.externalOrderId}</p><p className="text-sm text-amber-200">{event.reviewReason}</p></Card>)}
      <h2 className="font-medium">Recent events</h2>
      {events.map((event) => (
        <Card key={event.id}><div className="flex justify-between"><p>{event.externalOrderId} · {event.eventType}</p><Badge>{event.attributionStatus}</Badge></div></Card>
      ))}
    </div>
  );
}
