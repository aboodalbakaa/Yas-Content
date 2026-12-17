import { and, desc, eq, gte, lte } from "drizzle-orm";
import { Badge, Card, Empty, Stat } from "@/components/ui";
import { db } from "@/db";
import { campaigns } from "@/db/schema";
import { influencerProfiles } from "@/db/schema/influencers";
import { payoutLedger } from "@/db/schema/ledger";
import { formatMoney } from "@/lib/money";
import { requireRole } from "@/server/auth/guards";
import { ledgerTotals } from "@/server/services/ledger";

export default async function EarningsPage({ searchParams }: { searchParams: Promise<{ status?: string; from?: string; to?: string }> }) {
  const session = await requireRole("influencer");
  const query = await searchParams;
  const profile = await db.query.influencerProfiles.findFirst({ where: eq(influencerProfiles.userId, session.user.id) });
  if (!profile) return null;
  const filters = [
    eq(payoutLedger.influencerId, profile.id),
    eq(payoutLedger.entryType, "influencer_commission" as const),
  ];
  if (query.status) filters.push(eq(payoutLedger.status, query.status as "pending"));
  if (query.from) filters.push(gte(payoutLedger.createdAt, new Date(query.from)));
  if (query.to) filters.push(lte(payoutLedger.createdAt, new Date(query.to)));
  const entries = await db
    .select({ entry: payoutLedger, title: campaigns.title })
    .from(payoutLedger)
    .leftJoin(campaigns, eq(payoutLedger.campaignId, campaigns.id))
    .where(and(...filters))
    .orderBy(desc(payoutLedger.createdAt))
    .limit(100);
  const totals = await ledgerTotals({
    influencerId: profile.id,
    entryType: "influencer_commission",
    status: query.status,
    from: query.from ? new Date(query.from) : undefined,
    to: query.to ? new Date(query.to) : undefined,
  });
  const currencies = [...new Set(totals.map((row) => row.currency))];
  const shown = currencies.length ? currencies : ["USD"];
  return (
    <div className="space-y-4">
      <h1 className="text-2xl font-semibold">Earnings</h1>
      {shown.map((currency) => {
        const bucket = { pending: 0, approved: 0, paid: 0 };
        for (const row of totals.filter((item) => item.currency === currency)) bucket[row.status] = row.total;
        return (
          <div key={currency} className="grid grid-cols-3 gap-2">
            <Stat label={`Pending ${currency}`} value={formatMoney(bucket.pending, currency)} />
            <Stat label={`Approved ${currency}`} value={formatMoney(bucket.approved, currency)} />
            <Stat label={`Paid ${currency}`} value={formatMoney(bucket.paid, currency)} />
          </div>
        );
      })}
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
