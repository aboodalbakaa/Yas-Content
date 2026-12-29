import { and, desc, eq, gte, lte } from "drizzle-orm";
import { db } from "@/db";
import { influencerProfiles } from "@/db/schema";
import { payoutLedger } from "@/db/schema/ledger";
import { ApiError } from "@/lib/errors";
import { requireApiRole } from "@/server/auth/guards";
import { handle, json } from "@/server/http";
import { ledgerTotals } from "@/server/services/ledger";

export const GET = handle(async (req) => {
  const session = await requireApiRole();
  const url = new URL(req.url);
  const filters = {
    status: url.searchParams.get("status") ?? undefined,
    influencerId: url.searchParams.get("influencerId") ?? undefined,
    brandId: url.searchParams.get("brandId") ?? undefined,
    campaignId: url.searchParams.get("campaignId") ?? undefined,
    from: url.searchParams.get("from"),
    to: url.searchParams.get("to"),
  };
  if (session.user.role === "influencer") {
    const profile = await db.query.influencerProfiles.findFirst({
      where: eq(influencerProfiles.userId, session.user.id),
    });
    if (!profile) throw new ApiError(404, "not_found", "Profile not found");
    if (filters.influencerId && filters.influencerId !== profile.id) {
      throw new ApiError(403, "forbidden", "You can only view your own ledger");
    }
    filters.influencerId = profile.id;
  }
  const conditions = [eq(payoutLedger.entryType, session.user.role === "influencer" ? "influencer_commission" : payoutLedger.entryType)];
  if (session.user.role === "admin") conditions.pop();
  if (filters.influencerId) conditions.push(eq(payoutLedger.influencerId, filters.influencerId));
  if (filters.brandId && session.user.role === "admin") conditions.push(eq(payoutLedger.brandPartnerId, filters.brandId));
  if (filters.campaignId) conditions.push(eq(payoutLedger.campaignId, filters.campaignId));
  if (filters.status) conditions.push(eq(payoutLedger.status, filters.status as "pending"));
  if (filters.from) conditions.push(gte(payoutLedger.createdAt, new Date(filters.from)));
  if (filters.to) conditions.push(lte(payoutLedger.createdAt, new Date(filters.to)));
  const entries = await db
    .select()
    .from(payoutLedger)
    .where(conditions.length ? and(...conditions) : undefined)
    .orderBy(desc(payoutLedger.createdAt))
    .limit(500);
  const totals = await ledgerTotals({
    influencerId: filters.influencerId,
    brandId: session.user.role === "admin" ? filters.brandId : undefined,
    campaignId: filters.campaignId,
    status: filters.status,
    entryType: session.user.role === "influencer" ? "influencer_commission" : undefined,
    from: filters.from ? new Date(filters.from) : undefined,
    to: filters.to ? new Date(filters.to) : undefined,
  });
  return json({ entries, totals });
});
