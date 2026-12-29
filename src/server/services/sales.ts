import "server-only";
import { and, eq, inArray, ne, sql } from "drizzle-orm";
import { db, type Tx } from "@/db";
import { brandPartners, campaigns } from "@/db/schema";
import { influencerCodes } from "@/db/schema/influencers";
import { payoutLedger } from "@/db/schema/ledger";
import { salesEvents } from "@/db/schema/sales";
import { deltaForChange, splitForNet, splitToNumber, type Rates } from "@/lib/commission";
import { normalizeCode } from "@/lib/codes";
import { eligibleAtFromHold, holdDaysFromWindow, sumAppliedRefunds } from "@/lib/sale-events";

export type SaleInput = {
  brandPartnerId: string;
  eventType: "sale" | "refund" | "cancel";
  source: "webhook" | "csv" | "manual" | "seed";
  externalOrderId: string;
  externalEventId: string;
  occurredAt: Date;
  currency: string;
  amountMinor: number;
  grossAmountMinor?: number | null;
  discountAmountMinor?: number | null;
  discountCodes: string[];
  importBatchId?: string | null;
  rawPayload?: unknown;
};

export type SaleResult = {
  status: "created" | "duplicate" | "needs_review" | "error";
  orderId: string;
  eventId: string;
  attribution?: string;
  message?: string;
};

type Exec = Tx | typeof db;

async function attribute(tx: Exec, brandId: string, codes: string[]) {
  const normalized = codes.map(normalizeCode).filter(Boolean);
  if (normalized.length === 0) {
    return { kind: "unattributed" as const, normalized, matchedCode: null };
  }

  const own = await tx
    .select()
    .from(influencerCodes)
    .where(
      and(
        eq(influencerCodes.brandPartnerId, brandId),
        eq(influencerCodes.isActive, true),
        inArray(influencerCodes.code, normalized),
      ),
    );

  const ownMatch = normalized
    .map((code) => own.find((row) => row.code === code))
    .find((row) => row);
  if (ownMatch) {
    return { kind: "attributed" as const, normalized, matchedCode: ownMatch.code, code: ownMatch };
  }

  const foreign = await tx
    .select({ code: influencerCodes.code })
    .from(influencerCodes)
    .where(and(inArray(influencerCodes.code, normalized), ne(influencerCodes.brandPartnerId, brandId)));
  if (foreign.length > 0) {
    return {
      kind: "needs_review" as const,
      normalized,
      matchedCode: foreign[0]!.code,
      reason: "Matched code belongs to another brand",
    };
  }

  const brand = await tx.select().from(brandPartners).where(eq(brandPartners.id, brandId)).limit(1);
  const brandRow = brand[0];
  const masterHit = normalized.find((code) => code === brandRow?.masterDiscountCode?.toUpperCase());
  const campaignRows = await tx
    .select()
    .from(campaigns)
    .where(eq(campaigns.brandPartnerId, brandId));
  const masterCampaigns = campaignRows.filter((row) =>
    normalized.includes(row.masterDiscountCode.toUpperCase()),
  );
  if (masterHit || masterCampaigns.length > 0) {
    const active = masterCampaigns.filter((row) => row.status === "active");
    return {
      kind: "house" as const,
      normalized,
      matchedCode: masterHit ?? masterCampaigns[0]!.masterDiscountCode.toUpperCase(),
      campaign: active.length === 1 ? active[0] : null,
      brand: brandRow!,
    };
  }

  return { kind: "unattributed" as const, normalized, matchedCode: null };
}

async function insertLedger(
  tx: Exec,
  args: {
    saleId: string;
    brandId: string;
    campaignId: string | null;
    influencerId: string | null;
    currency: string;
    eligibleAt: Date;
    status: "pending" | "approved";
    brand: number;
    influencer: number;
    yas: number;
  },
) {
  const rows: (typeof payoutLedger.$inferInsert)[] = [
    {
      saleEventId: args.saleId,
      brandPartnerId: args.brandId,
      campaignId: args.campaignId,
      influencerId: null,
      entryType: "brand_commission",
      fromParty: "brand",
      toParty: "yas",
      amountMinor: args.brand,
      currency: args.currency,
      status: args.status,
      eligibleAt: args.eligibleAt,
      approvedAt: args.status === "approved" ? new Date() : null,
    },
  ];
  if (args.influencer !== 0 && args.influencerId) {
    rows.push({
      saleEventId: args.saleId,
      brandPartnerId: args.brandId,
      campaignId: args.campaignId,
      influencerId: args.influencerId,
      entryType: "influencer_commission",
      fromParty: "yas",
      toParty: "influencer",
      amountMinor: args.influencer,
      currency: args.currency,
      status: args.status,
      eligibleAt: args.eligibleAt,
      approvedAt: args.status === "approved" ? new Date() : null,
    });
  }
  if (args.yas !== 0) {
    rows.push({
      saleEventId: args.saleId,
      brandPartnerId: args.brandId,
      campaignId: args.campaignId,
      influencerId: null,
      entryType: "yas_net",
      fromParty: "yas",
      toParty: "yas",
      amountMinor: args.yas,
      currency: args.currency,
      status: args.status,
      eligibleAt: args.eligibleAt,
      approvedAt: args.status === "approved" ? new Date() : null,
    });
  }
  if (rows.length) await tx.insert(payoutLedger).values(rows).onConflictDoNothing();
}

export async function recordSaleEvent(input: SaleInput, tx?: Tx): Promise<SaleResult> {
  const run = async (dbx: Exec): Promise<SaleResult> => {
    const brandRows = await dbx.select().from(brandPartners).where(eq(brandPartners.id, input.brandPartnerId)).limit(1);
    const brand = brandRows[0];
    if (!brand) return { status: "error", orderId: input.externalOrderId, eventId: input.externalEventId, message: "Unknown brand" };

    const codes = input.discountCodes.map(normalizeCode).filter(Boolean);
    const currency = input.currency.trim().toUpperCase();
    const brandCurrency = brand.currency.trim().toUpperCase();

    let attribution = await attribute(dbx, brand.id, codes);
    let amountMinor = input.amountMinor;
    let parent: typeof salesEvents.$inferSelect | null = null;
    let rates: Rates | null = null;
    let campaignId: string | null = null;
    let influencerId: string | null = null;
    let codeId: string | null = null;
    let reviewReason: string | null = null;
    let holdDays: number | null = null;
    let status = attribution.kind;

    if (currency !== brandCurrency) {
      status = "needs_review";
      reviewReason = "Currency does not match the brand currency";
    }

    if (input.eventType !== "sale") {
      const roots = await dbx
        .select()
        .from(salesEvents)
        .where(
          and(
            eq(salesEvents.brandPartnerId, brand.id),
            eq(salesEvents.externalOrderId, input.externalOrderId),
            eq(salesEvents.eventType, "sale"),
          ),
        )
        .for("update");
      parent = roots[0] ?? null;
      if (!parent) {
        status = "needs_review";
        reviewReason = "Refund has no original sale";
      } else if (status !== "needs_review") {
        const prior = await dbx
          .select({
            amountMinor: salesEvents.amountMinor,
            eventType: salesEvents.eventType,
            parentSaleEventId: salesEvents.parentSaleEventId,
            attributionStatus: salesEvents.attributionStatus,
          })
          .from(salesEvents)
          .where(
            and(
              eq(salesEvents.brandPartnerId, brand.id),
              eq(salesEvents.parentSaleEventId, parent.id),
              inArray(salesEvents.eventType, ["refund", "cancel"]),
            ),
          );
        const refunded = sumAppliedRefunds(prior, parent.id);
        const remaining = parent.amountMinor - refunded;
        if (input.eventType === "cancel") amountMinor = Math.max(remaining, 0);
        if (amountMinor > remaining) {
          status = "needs_review";
          reviewReason = "Refund is larger than the remaining net";
        } else {
          rates = {
            yasRateBps: parent.appliedYasRateBps ?? 0,
            splitBps: parent.appliedSplitBps ?? 0,
          };
          holdDays = parent.holdDays;
          campaignId = parent.campaignId;
          influencerId = parent.influencerId;
          codeId = parent.influencerCodeId;
          attribution = {
            kind: parent.attributionStatus === "house" ? "house" : "attributed",
            normalized: codes,
            matchedCode: parent.matchedCode,
          } as typeof attribution;
          status = parent.attributionStatus === "unattributed" || parent.attributionStatus === "needs_review"
            ? parent.attributionStatus
            : parent.attributionStatus;
        }
      }
    } else if (status === "attributed" && attribution.kind === "attributed") {
      rates = { yasRateBps: attribution.code.yasRateBps, splitBps: attribution.code.influencerSplitBps };
      holdDays = null;
      campaignId = attribution.code.campaignId;
      influencerId = attribution.code.influencerId;
      codeId = attribution.code.id;
    } else if (status === "house" && attribution.kind === "house") {
      const campaign = attribution.campaign;
      rates = {
        yasRateBps: campaign?.yasRateBps ?? attribution.brand.defaultYasRateBps,
        splitBps: 0,
      };
      holdDays = campaign?.holdDays ?? 30;
      campaignId = campaign?.id ?? null;
    }

    if (input.eventType === "sale") {
      if (campaignId) {
        const campaignHold = await dbx
          .select({ holdDays: campaigns.holdDays })
          .from(campaigns)
          .where(eq(campaigns.id, campaignId))
          .limit(1);
        holdDays = campaignHold[0]?.holdDays ?? 30;
      } else {
        holdDays = 30;
      }
    } else if (parent && holdDays == null) {
      const rootLedger = await dbx
        .select({ eligibleAt: payoutLedger.eligibleAt })
        .from(payoutLedger)
        .where(eq(payoutLedger.saleEventId, parent.id))
        .limit(1);
      holdDays = rootLedger[0] ? holdDaysFromWindow(parent.occurredAt, rootLedger[0].eligibleAt) : 30;
    }

    let inserted: (typeof salesEvents.$inferSelect)[] = [];
    try {
      inserted = await dbx
      .insert(salesEvents)
      .values({
        brandPartnerId: brand.id,
        campaignId,
        influencerCodeId: codeId,
        influencerId,
        parentSaleEventId: parent?.id ?? null,
        eventType: input.eventType,
        source: input.source,
        externalOrderId: input.externalOrderId,
        externalEventId: input.externalEventId,
        occurredAt: input.occurredAt,
        currency,
        amountMinor,
        grossAmountMinor: input.grossAmountMinor ?? null,
        discountAmountMinor: input.discountAmountMinor ?? null,
        discountCodesRaw: codes,
        matchedCode: "matchedCode" in attribution ? attribution.matchedCode : null,
        attributionStatus: status === "needs_review" ? "needs_review" : status,
        appliedYasRateBps: rates?.yasRateBps ?? null,
        appliedSplitBps: rates?.splitBps ?? null,
        reviewReason,
        holdDays,
        importBatchId: input.importBatchId ?? null,
        rawPayload: input.rawPayload ?? null,
      })
      .onConflictDoNothing()
      .returning();
    } catch (error) {
      const code = pgCode(error);
      if (code === "23505") {
        return { status: "duplicate", orderId: input.externalOrderId, eventId: input.externalEventId, attribution: status };
      }
      throw error;
    }

    const row = inserted[0];
    if (!row) {
      return { status: "duplicate", orderId: input.externalOrderId, eventId: input.externalEventId, attribution: status };
    }
    if (row.attributionStatus === "needs_review" || row.attributionStatus === "unattributed" || !rates) {
      return {
        status: row.attributionStatus === "needs_review" ? "needs_review" : "created",
        orderId: input.externalOrderId,
        eventId: input.externalEventId,
        attribution: row.attributionStatus,
        message: reviewReason ?? undefined,
      };
    }

    const snapshotHold = holdDays ?? 30;
    let numbers = { brand: 0, influencer: 0, yas: 0 };
    let eligibleAt = eligibleAtFromHold(input.eventType === "sale" || !parent ? input.occurredAt : parent.occurredAt, snapshotHold);
    let ledgerStatus: "pending" | "approved" = "pending";

    if (input.eventType === "sale") {
      numbers = splitToNumber(splitForNet(BigInt(amountMinor), rates));
    } else if (parent) {
      const prior = await dbx
        .select({
          amountMinor: salesEvents.amountMinor,
          eventType: salesEvents.eventType,
          parentSaleEventId: salesEvents.parentSaleEventId,
          attributionStatus: salesEvents.attributionStatus,
        })
        .from(salesEvents)
        .where(
          and(
            eq(salesEvents.parentSaleEventId, parent.id),
            inArray(salesEvents.eventType, ["refund", "cancel"]),
          ),
        );
      const refundedIncluding = sumAppliedRefunds(prior, parent.id);
      const nextNet = parent.amountMinor - refundedIncluding;
      const prevNet = nextNet + amountMinor;
      numbers = splitToNumber(deltaForChange(BigInt(prevNet), BigInt(Math.max(nextNet, 0)), rates));
      eligibleAt = eligibleAtFromHold(parent.occurredAt, snapshotHold);
      const existing = await dbx
        .select({ status: payoutLedger.status })
        .from(payoutLedger)
        .where(eq(payoutLedger.saleEventId, parent.id));
      if (existing.some((entry) => entry.status === "approved" || entry.status === "paid")) {
        ledgerStatus = "approved";
      }
    }

    await insertLedger(dbx, {
      saleId: row.id,
      brandId: brand.id,
      campaignId,
      influencerId,
      currency,
      eligibleAt,
      status: ledgerStatus,
      ...numbers,
    });

    return {
      status: "created",
      orderId: input.externalOrderId,
      eventId: input.externalEventId,
      attribution: row.attributionStatus,
    };
  };

  if (tx) return run(tx);
  return db.transaction(async (trx) => run(trx));
}

export async function importSalesRows(args: {
  brandPartnerId: string;
  rows: SaleInput[];
  dryRun: boolean;
  errors: { row: number; message: string }[];
}) {
  const summary = {
    batchId: args.rows[0]?.importBatchId ?? null,
    dryRun: args.dryRun,
    rows: args.rows.length + args.errors.length,
    created: 0,
    duplicates: 0,
    attributed: 0,
    house: 0,
    unattributed: 0,
    needsReview: 0,
    errors: args.errors,
  };

  const apply = async (dbx: Tx) => {
    for (const row of args.rows) {
      const result = await recordSaleEvent(row, dbx);
      if (result.status === "duplicate") summary.duplicates += 1;
      else if (result.status === "needs_review") summary.needsReview += 1;
      else if (result.status === "created") {
        summary.created += 1;
        if (result.attribution === "attributed") summary.attributed += 1;
        else if (result.attribution === "house") summary.house += 1;
        else if (result.attribution === "unattributed") summary.unattributed += 1;
        else if (result.attribution === "needs_review") summary.needsReview += 1;
      } else {
        summary.errors.push({ row: 0, message: result.message ?? "Row failed" });
      }
    }
  };

  if (args.dryRun) {
    try {
      await db.transaction(async (trx) => {
        await apply(trx);
        await trx.execute(sql`select set_config('yas.dry_run', '1', true)`);
        throw new DryRun();
      });
    } catch (error) {
      if (!(error instanceof DryRun)) throw error;
    }
    return summary;
  }

  await db.transaction(async (trx) => apply(trx));
  return summary;
}

class DryRun extends Error {
  constructor() {
    super("dry-run");
  }
}

function pgCode(error: unknown): string | undefined {
  if (!error || typeof error !== "object") return undefined;
  if ("code" in error && typeof error.code === "string") return error.code;
  if ("cause" in error) return pgCode(error.cause);
  return undefined;
}
