import { and, eq } from "drizzle-orm";
import { db } from "@/db";
import { users } from "@/db/schema";
import { campaigns } from "@/db/schema/campaigns";
import { influencerProfiles } from "@/db/schema/influencers";
import { payoutLedger } from "@/db/schema/ledger";
import { formatMoney } from "@/lib/money";
import { payoutCsv, provinceFromCity } from "@/lib/payout-csv";
import { requireApiRole } from "@/server/auth/guards";
import { handle } from "@/server/http";

export const GET = handle(async () => {
  await requireApiRole("admin");
  const rows = await db
    .select({
      name: influencerProfiles.displayName,
      email: users.email,
      city: influencerProfiles.city,
      campaign: campaigns.title,
      amountMinor: payoutLedger.amountMinor,
      currency: payoutLedger.currency,
      status: payoutLedger.status,
      reference: payoutLedger.payoutReference,
      hstRegistered: influencerProfiles.hstRegistered,
      hstNumber: influencerProfiles.hstNumber,
    })
    .from(payoutLedger)
    .leftJoin(influencerProfiles, eq(payoutLedger.influencerId, influencerProfiles.id))
    .leftJoin(users, eq(influencerProfiles.userId, users.id))
    .leftJoin(campaigns, eq(payoutLedger.campaignId, campaigns.id))
    .where(and(eq(payoutLedger.entryType, "influencer_commission"), eq(payoutLedger.status, "approved")));
  const csv = payoutCsv(rows.map((row) => ({
    name: row.name ?? "Creator",
    email: row.email ?? "",
    province: provinceFromCity(row.city),
    campaign: row.campaign ?? "",
    amount: formatMoney(row.amountMinor, row.currency.trim() || "CAD"),
    status: row.status,
    reference: row.reference ?? "",
    hstRegistered: row.hstRegistered ? "yes" : "no",
    hstNumber: row.hstNumber ?? "",
  })));
  return new Response(csv, {
    headers: { "content-type": "text/csv; charset=utf-8", "content-disposition": "attachment; filename=yas-approved-payouts.csv" },
  });
});
