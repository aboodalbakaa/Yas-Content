import { sql } from "drizzle-orm";
import { char, check, date, index, integer, pgTable, text, uuid } from "drizzle-orm/pg-core";
import { users } from "./auth";
import { brandStatus } from "./enums";
import { timestamps } from "./_helpers";

export const brandPartners = pgTable(
  "brand_partners",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    name: text("name").notNull(),
    slug: text("slug").notNull().unique(),
    website: text("website"),
    logoUrl: text("logo_url"),
    contactName: text("contact_name"),
    contactEmail: text("contact_email"),
    status: brandStatus("status").notNull().default("active"),
    currency: char("currency", { length: 3 }).notNull().default("CAD"),
    defaultYasRateBps: integer("default_yas_rate_bps").notNull(),
    masterDiscountCode: text("master_discount_code").notNull(),
    masterAffiliateUrl: text("master_affiliate_url"),
    webhookSecretVersion: integer("webhook_secret_version").notNull().default(1),
    contractStartsOn: date("contract_starts_on", { mode: "string" }),
    contractEndsOn: date("contract_ends_on", { mode: "string" }),
    notes: text("notes"),
    createdById: text("created_by_id").references(() => users.id, { onDelete: "set null" }),
    ...timestamps,
  },
  (t) => [
    check("brand_rate_bps_chk", sql`${t.defaultYasRateBps} between 0 and 10000`),
    index("brand_partners_status_idx").on(t.status),
  ],
);
