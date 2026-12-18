import { bigint, char, index, pgTable, text, unique, uuid } from "drizzle-orm/pg-core";
import { users } from "./auth";
import { brandPartners } from "./brands";
import { campaigns } from "./campaigns";
import { ledgerEntryType, ledgerParty, ledgerStatus } from "./enums";
import { influencerProfiles } from "./influencers";
import { salesEvents } from "./sales";
import { timestamps, ts } from "./_helpers";

export const payoutLedger = pgTable(
  "payout_ledger",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    saleEventId: uuid("sale_event_id")
      .notNull()
      .references(() => salesEvents.id, { onDelete: "restrict" }),
    brandPartnerId: uuid("brand_partner_id")
      .notNull()
      .references(() => brandPartners.id, { onDelete: "restrict" }),
    campaignId: uuid("campaign_id").references(() => campaigns.id, { onDelete: "restrict" }),
    influencerId: uuid("influencer_id").references(() => influencerProfiles.id, { onDelete: "restrict" }),
    entryType: ledgerEntryType("entry_type").notNull(),
    fromParty: ledgerParty("from_party").notNull(),
    toParty: ledgerParty("to_party").notNull(),
    amountMinor: bigint("amount_minor", { mode: "number" }).notNull(),
    currency: char("currency", { length: 3 }).notNull(),
    status: ledgerStatus("status").notNull().default("pending"),
    eligibleAt: ts("eligible_at").notNull(),
    approvedAt: ts("approved_at"),
    approvedById: text("approved_by_id").references(() => users.id, { onDelete: "set null" }),
    paidAt: ts("paid_at"),
    paidById: text("paid_by_id").references(() => users.id, { onDelete: "set null" }),
    payoutReference: text("payout_reference"),
    ...timestamps,
  },
  (t) => [
    unique("ledger_event_entry_uq").on(t.saleEventId, t.entryType),
    index("ledger_influencer_status_idx").on(t.influencerId, t.status),
    index("ledger_brand_status_idx").on(t.brandPartnerId, t.status),
    index("ledger_campaign_idx").on(t.campaignId),
  ],
);
