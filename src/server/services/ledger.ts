import "server-only";
import { and, eq, inArray, lte, sql } from "drizzle-orm";
import { db } from "@/db";
import { payoutLedger } from "@/db/schema/ledger";
import { ApiError } from "@/lib/errors";

export async function approvePayouts(args: { entryIds?: string[]; allEligible?: boolean; adminId: string }) {
  const now = new Date();
  const where = args.allEligible
    ? and(eq(payoutLedger.status, "pending"), lte(payoutLedger.eligibleAt, now))
    : and(eq(payoutLedger.status, "pending"), lte(payoutLedger.eligibleAt, now), inArray(payoutLedger.id, args.entryIds ?? []));
  if (!args.allEligible && !args.entryIds?.length) return { approved: 0 };
  const updated = await db
    .update(payoutLedger)
    .set({ status: "approved", approvedAt: now, approvedById: args.adminId, updatedAt: now })
    .where(where)
    .returning({ id: payoutLedger.id });
  return { approved: updated.length };
}

export async function markPayoutsPaid(args: { entryIds: string[]; payoutReference: string; adminId: string }) {
  if (!args.entryIds.length) throw new ApiError(400, "invalid_request", "Choose at least one entry");
  if (!args.payoutReference.trim()) throw new ApiError(400, "invalid_request", "A payout reference is required");
  const rows = await db.select().from(payoutLedger).where(inArray(payoutLedger.id, args.entryIds));
  if (rows.length !== args.entryIds.length) throw new ApiError(404, "not_found", "Some entries were not found");
  if (rows.some((row) => row.status !== "approved")) {
    throw new ApiError(409, "conflict", "Only approved entries can be marked paid");
  }
  const currencies = new Set(rows.map((row) => row.currency.trim()));
  const payees = new Set(rows.map((row) => `${row.entryType}:${row.influencerId ?? row.brandPartnerId}`));
  if (currencies.size !== 1 || payees.size !== 1) {
    throw new ApiError(400, "invalid_request", "Mark paid one currency and one payee at a time");
  }
  const now = new Date();
  const updated = await db
    .update(payoutLedger)
    .set({
      status: "paid",
      paidAt: now,
      paidById: args.adminId,
      payoutReference: args.payoutReference.trim(),
      updatedAt: now,
    })
    .where(and(inArray(payoutLedger.id, args.entryIds), eq(payoutLedger.status, "approved")))
    .returning({ id: payoutLedger.id, amountMinor: payoutLedger.amountMinor });
  return {
    paid: updated.length,
    totalMinor: updated.reduce((sum, row) => sum + row.amountMinor, 0),
  };
}

export async function ledgerTotals(filters: {
  influencerId?: string;
  brandId?: string;
  campaignId?: string;
  status?: string;
  entryType?: "brand_commission" | "influencer_commission" | "yas_net";
  from?: Date;
  to?: Date;
}) {
  const conditions = [];
  if (filters.influencerId) conditions.push(eq(payoutLedger.influencerId, filters.influencerId));
  if (filters.brandId) conditions.push(eq(payoutLedger.brandPartnerId, filters.brandId));
  if (filters.campaignId) conditions.push(eq(payoutLedger.campaignId, filters.campaignId));
  if (filters.status) conditions.push(eq(payoutLedger.status, filters.status as "pending"));
  if (filters.entryType) conditions.push(eq(payoutLedger.entryType, filters.entryType));
  if (filters.from) conditions.push(sql`${payoutLedger.createdAt} >= ${filters.from}`);
  if (filters.to) conditions.push(sql`${payoutLedger.createdAt} <= ${filters.to}`);
  const rows = await db
    .select({
      entryType: payoutLedger.entryType,
      status: payoutLedger.status,
      currency: payoutLedger.currency,
      total: sql<string>`coalesce(sum(${payoutLedger.amountMinor}), 0)::bigint`,
    })
    .from(payoutLedger)
    .where(conditions.length ? and(...conditions) : undefined)
    .groupBy(payoutLedger.entryType, payoutLedger.status, payoutLedger.currency);
  return rows.map((row) => ({
    entryType: row.entryType,
    status: row.status,
    currency: row.currency.trim(),
    total: Number(row.total),
  }));
}
