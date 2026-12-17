import { and, desc, eq } from "drizzle-orm";
import { Badge, Card, Empty, Stat } from "@/components/ui";
import { db } from "@/db";
import { campaigns } from "@/db/schema";
import { influencerProfiles } from "@/db/schema/influencers";
import { payoutLedger } from "@/db/schema/ledger";
import { formatMoney } from "@/lib/money";
import { requireRole } from "@/server/auth/guards";

export default async function EarningsPage() {
  const session = await requireRole("influencer");
  const profile = await db.query.influencerProfiles.findFirst({ where: eq(influencerProfiles.userId, session.user.id) });
  if (!profile) return null;
  const entries = await db
    .select({ entry: payoutLedger, title: campaigns.title })
    .from(payoutLedger)
    .leftJoin(campaigns, eq(payoutLedger.campaignId, campaigns.id))
    .where(and(eq(payoutLedger.influencerId, profile.id), eq(payoutLedger.entryType, "influencer_commission")))
    .orderBy(desc(payoutLedger.createdAt))
    .limit(100);
  const totals = { pending: 0, approved: 0, paid: 0 };
  for (const row of entries) totals[row.entry.status] += row.entry.amountMinor;
  const currency = entries[0]?.entry.currency ?? "USD";
  return (
    <div className="space-y-4">
      <h1 className="text-2xl font-semibold">Earnings</h1>
      <div className="grid grid-cols-3 gap-2">
        <Stat label="Pending" value={formatMoney(totals.pending, currency)} />
        <Stat label="Approved" value={formatMoney(totals.approved, currency)} />
        <Stat label="Paid" value={formatMoney(totals.paid, currency)} />
      </div>
      {entries.length === 0 ? <Empty title="No commission yet" body="Attributed sales land here after YAS imports them." /> : entries.map((row) => (
        <Card key={row.entry.id}>
          <div className="flex items-center justify-between">
            <div>
              <p className="font-medium">{formatMoney(row.entry.amountMinor, row.entry.currency)}</p>
              <p className="text-sm text-white/55">{row.title ?? "Campaign"} {row.entry.payoutReference ? `· ${row.entry.payoutReference}` : ""}</p>
            </div>
            <Badge tone={row.entry.status === "paid" ? "green" : row.entry.status === "approved" ? "blue" : "amber"}>{row.entry.status}</Badge>
          </div>
        </Card>
      ))}
    </div>
  );
}
