import { pgEnum } from "drizzle-orm/pg-core";

export const userRole = pgEnum("user_role", ["admin", "influencer"]);
export const platform = pgEnum("platform", [
  "tiktok",
  "instagram",
  "youtube",
  "snapchat",
  "x",
  "facebook",
  "other",
]);
export const brandStatus = pgEnum("brand_status", ["prospect", "active", "paused", "ended"]);
export const campaignStatus = pgEnum("campaign_status", ["draft", "active", "paused", "ended"]);
export const campaignKind = pgEnum("campaign_kind", ["paid_ugc", "seeding", "event", "affiliate"]);
export const proofStatus = pgEnum("proof_status", ["submitted", "coordinator_ok", "approved", "needs_revision"]);
export const deskStatus = pgEnum("desk_status", ["pending", "coordinator_ok", "approved", "needs_revision"]);
export const assignmentStatus = pgEnum("assignment_status", [
  "invited",
  "joined",
  "declined",
  "removed",
  "completed",
]);
export const submissionStatus = pgEnum("submission_status", [
  "draft",
  "submitted",
  "changes_requested",
  "approved",
  "rejected",
  "live",
]);
export const kpiSource = pgEnum("kpi_source", ["manual", "csv", "api", "seed"]);
export const saleEventType = pgEnum("sale_event_type", ["sale", "refund", "cancel"]);
export const saleSource = pgEnum("sale_source", ["webhook", "csv", "manual", "seed"]);
export const attributionStatus = pgEnum("attribution_status", [
  "attributed",
  "house",
  "unattributed",
  "needs_review",
]);
export const ledgerEntryType = pgEnum("ledger_entry_type", [
  "brand_commission",
  "influencer_commission",
  "yas_net",
]);
export const ledgerParty = pgEnum("ledger_party", ["brand", "yas", "influencer"]);
export const ledgerStatus = pgEnum("ledger_status", ["pending", "approved", "paid"]);
export const notificationType = pgEnum("notification_type", [
  "campaign_invite",
  "campaign_update",
  "submission_review",
  "sale_attributed",
  "payout_approved",
  "payout_paid",
  "system",
]);
