import { sql } from "drizzle-orm";
import {
  bigint,
  boolean,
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
} from "drizzle-orm/pg-core";
import { users } from "./auth";
import { brandPartners } from "./brands";
import { campaigns } from "./campaigns";
import { assignmentStatus, deskStatus, platform } from "./enums";
import { timestamps, ts } from "./_helpers";

export type SocialAccount = {
  platform: (typeof platform.enumValues)[number];
  handle: string;
  url: string;
  followers: number;
  avgViews?: number;
  engagementRateBps?: number;
};

export const influencerProfiles = pgTable(
  "influencer_profiles",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    userId: text("user_id")
      .notNull()
      .unique()
      .references(() => users.id, { onDelete: "cascade" }),
    displayName: text("display_name").notNull(),
    handle: text("handle").notNull().unique(),
    bio: text("bio"),
    avatarUrl: text("avatar_url"),
    country: char("country", { length: 2 }),
    city: text("city"),
    hub: text("hub").notNull().default("Other"),
    inPerson: boolean("in_person").notNull().default(false),
    hstRegistered: boolean("hst_registered").notNull().default(false),
    hstNumber: text("hst_number"),
    deskStatus: deskStatus("desk_status").notNull().default("pending"),
    languages: text("languages").array().notNull().default(sql`'{}'::text[]`),
    niches: text("niches").array().notNull().default(sql`'{}'::text[]`),
    primaryPlatform: platform("primary_platform"),
    socials: jsonb("socials").$type<SocialAccount[]>().notNull().default(sql`'[]'::jsonb`),
    totalFollowers: integer("total_followers").notNull().default(0),
    avgEngagementBps: integer("avg_engagement_bps").notNull().default(0),
    payoutEmail: text("payout_email"),
    onboardingCompletedAt: ts("onboarding_completed_at"),
    ...timestamps,
  },
  (t) => [
    index("influencer_niches_gin").using("gin", t.niches),
    index("influencer_followers_idx").on(t.totalFollowers),
  ],
);

export const campaignAssignments = pgTable(
  "campaign_assignments",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    campaignId: uuid("campaign_id")
      .notNull()
      .references(() => campaigns.id, { onDelete: "cascade" }),
    influencerId: uuid("influencer_id")
      .notNull()
      .references(() => influencerProfiles.id, { onDelete: "cascade" }),
    status: assignmentStatus("status").notNull().default("invited"),
    influencerSplitBpsOverride: integer("influencer_split_bps_override"),
    invitedById: text("invited_by_id").references(() => users.id, { onDelete: "set null" }),
    invitedAt: ts("invited_at").notNull().defaultNow(),
    respondedAt: ts("responded_at"),
    note: text("note"),
    shippingStatus: text("shipping_status"),
    checkedIn: boolean("checked_in").notNull().default(false),
    ...timestamps,
  },
  (t) => [
    unique("assignment_campaign_influencer_uq").on(t.campaignId, t.influencerId),
    index("assignments_influencer_status_idx").on(t.influencerId, t.status),
  ],
);

export const influencerCodes = pgTable(
  "influencer_codes",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    code: text("code").notNull(),
    assignmentId: uuid("assignment_id")
      .notNull()
      .unique()
      .references(() => campaignAssignments.id, { onDelete: "restrict" }),
    campaignId: uuid("campaign_id")
      .notNull()
      .references(() => campaigns.id, { onDelete: "restrict" }),
    influencerId: uuid("influencer_id")
      .notNull()
      .references(() => influencerProfiles.id, { onDelete: "restrict" }),
    brandPartnerId: uuid("brand_partner_id")
      .notNull()
      .references(() => brandPartners.id, { onDelete: "restrict" }),
    masterDiscountCode: text("master_discount_code").notNull(),
    yasRateBps: integer("yas_rate_bps").notNull(),
    influencerSplitBps: integer("influencer_split_bps").notNull(),
    customerDiscountPct: integer("customer_discount_pct").notNull(),
    isActive: boolean("is_active").notNull().default(true),
    clickCount: integer("click_count").notNull().default(0),
    provisionedInStoreAt: ts("provisioned_in_store_at"),
    ...timestamps,
  },
  (t) => [
    uniqueIndex("influencer_codes_code_uq").on(t.code),
    index("influencer_codes_campaign_idx").on(t.campaignId),
    index("influencer_codes_influencer_idx").on(t.influencerId),
    check("influencer_code_format_chk", sql`${t.code} ~ '^[A-Z0-9-]{4,32}$'`),
  ],
);

export const linkClicks = pgTable(
  "link_clicks",
  {
    id: bigint("id", { mode: "number" }).primaryKey().generatedAlwaysAsIdentity(),
    codeId: uuid("code_id")
      .notNull()
      .references(() => influencerCodes.id, { onDelete: "cascade" }),
    clickedAt: ts("clicked_at").notNull().defaultNow(),
    ipHash: text("ip_hash").notNull(),
    userAgent: text("user_agent"),
    referer: text("referer"),
    countedUnique: boolean("counted_unique").notNull(),
  },
  (t) => [index("link_clicks_code_time_idx").on(t.codeId, t.clickedAt)],
);
