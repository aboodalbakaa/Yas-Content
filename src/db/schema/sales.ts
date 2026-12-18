import { sql } from "drizzle-orm";
import {
  bigint,
  char,
  check,
  index,
  integer,
  jsonb,
  pgTable,
  text,
  unique,
  uniqueIndex,
  uuid,
  type AnyPgColumn,
} from "drizzle-orm/pg-core";
import { brandPartners } from "./brands";
import { campaigns } from "./campaigns";
import { attributionStatus, saleEventType, saleSource } from "./enums";
import { influencerCodes, influencerProfiles } from "./influencers";
import { ts } from "./_helpers";

export const salesEvents = pgTable(
  "sales_events",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    brandPartnerId: uuid("brand_partner_id")
      .notNull()
      .references(() => brandPartners.id, { onDelete: "restrict" }),
    campaignId: uuid("campaign_id").references(() => campaigns.id, { onDelete: "restrict" }),
    influencerCodeId: uuid("influencer_code_id").references(() => influencerCodes.id, {
      onDelete: "restrict",
    }),
    influencerId: uuid("influencer_id").references(() => influencerProfiles.id, { onDelete: "restrict" }),
    parentSaleEventId: uuid("parent_sale_event_id").references((): AnyPgColumn => salesEvents.id),
    eventType: saleEventType("event_type").notNull(),
    source: saleSource("source").notNull(),
    externalOrderId: text("external_order_id").notNull(),
    externalEventId: text("external_event_id").notNull(),
    occurredAt: ts("occurred_at").notNull(),
    currency: char("currency", { length: 3 }).notNull(),
    amountMinor: bigint("amount_minor", { mode: "number" }).notNull(),
    grossAmountMinor: bigint("gross_amount_minor", { mode: "number" }),
    discountAmountMinor: bigint("discount_amount_minor", { mode: "number" }),
    discountCodesRaw: text("discount_codes_raw").array().notNull().default(sql`'{}'::text[]`),
    matchedCode: text("matched_code"),
    attributionStatus: attributionStatus("attribution_status").notNull(),
    appliedYasRateBps: integer("applied_yas_rate_bps"),
    appliedSplitBps: integer("applied_split_bps"),
    holdDays: integer("hold_days"),
    reviewReason: text("review_reason"),
    importBatchId: text("import_batch_id"),
    rawPayload: jsonb("raw_payload"),
    createdAt: ts("created_at").notNull().defaultNow(),
  },
  (t) => [
    unique("sales_event_idem_uq").on(t.brandPartnerId, t.externalOrderId, t.eventType, t.externalEventId),
    uniqueIndex("sales_one_sale_per_order_uq")
      .on(t.brandPartnerId, t.externalOrderId)
      .where(sql`${t.eventType} = 'sale'`),
    check("sales_amount_chk", sql`${t.amountMinor} >= 0`),
    index("sales_campaign_time_idx").on(t.campaignId, t.occurredAt),
    index("sales_influencer_time_idx").on(t.influencerId, t.occurredAt),
    index("sales_order_idx").on(t.brandPartnerId, t.externalOrderId),
  ],
);
