import { sql } from "drizzle-orm";
import { boolean, char, check, index, integer, jsonb, pgTable, text, uuid } from "drizzle-orm/pg-core";
import { users } from "./auth";
import { brandPartners } from "./brands";
import { campaignKind, campaignStatus, platform } from "./enums";
import { timestamps, ts } from "./_helpers";

export const campaigns = pgTable(
  "campaigns",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    brandPartnerId: uuid("brand_partner_id")
      .notNull()
      .references(() => brandPartners.id, { onDelete: "restrict" }),
    title: text("title").notNull(),
    slug: text("slug").notNull().unique(),
    productName: text("product_name").notNull(),
    productUrl: text("product_url").notNull(),
    productImageUrl: text("product_image_url"),
    brief: text("brief").notNull(),
    keyMessages: jsonb("key_messages").$type<string[]>().notNull().default(sql`'[]'::jsonb`),
    dos: jsonb("dos").$type<string[]>().notNull().default(sql`'[]'::jsonb`),
    donts: jsonb("donts").$type<string[]>().notNull().default(sql`'[]'::jsonb`),
    platforms: platform("platforms").array().notNull(),
    status: campaignStatus("status").notNull().default("draft"),
    kind: campaignKind("kind").notNull().default("affiliate"),
    recapToken: text("recap_token").notNull(),
    eventCity: text("event_city"),
    eventStartsAt: ts("event_starts_at"),
    shippingNote: text("shipping_note"),
    openEnrollment: boolean("open_enrollment").notNull().default(true),
    currency: char("currency", { length: 3 }).notNull(),
    yasRateBps: integer("yas_rate_bps").notNull(),
    influencerSplitBps: integer("influencer_split_bps").notNull(),
    customerDiscountPct: integer("customer_discount_pct").notNull(),
    masterDiscountCode: text("master_discount_code").notNull(),
    destinationUrlTemplate: text("destination_url_template").notNull(),
    holdDays: integer("hold_days").notNull().default(30),
    startsAt: ts("starts_at"),
    endsAt: ts("ends_at"),
    createdById: text("created_by_id").references(() => users.id, { onDelete: "set null" }),
    ...timestamps,
  },
  (t) => [
    check(
      "campaign_rates_chk",
      sql`${t.yasRateBps} between 0 and 10000 and ${t.influencerSplitBps} between 0 and 10000`,
    ),
    check("campaign_discount_chk", sql`${t.customerDiscountPct} between 0 and 100`),
    index("campaigns_brand_idx").on(t.brandPartnerId),
    index("campaigns_status_idx").on(t.status),
  ],
);
