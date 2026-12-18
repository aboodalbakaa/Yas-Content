import { boolean, index, integer, pgTable, text, uuid } from "drizzle-orm/pg-core";
import { users } from "./auth";
import { campaigns } from "./campaigns";
import { platform, proofStatus, submissionStatus } from "./enums";
import { campaignAssignments, influencerProfiles } from "./influencers";
import { timestamps, ts } from "./_helpers";

export const contentSubmissions = pgTable(
  "content_submissions",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    assignmentId: uuid("assignment_id")
      .notNull()
      .references(() => campaignAssignments.id, { onDelete: "cascade" }),
    campaignId: uuid("campaign_id")
      .notNull()
      .references(() => campaigns.id, { onDelete: "cascade" }),
    influencerId: uuid("influencer_id")
      .notNull()
      .references(() => influencerProfiles.id, { onDelete: "cascade" }),
    platform: platform("platform").notNull(),
    title: text("title"),
    script: text("script"),
    caption: text("caption"),
    postUrl: text("post_url"),
    mediaUrl: text("media_url"),
    aiGenerated: boolean("ai_generated").notNull().default(false),
    status: submissionStatus("status").notNull().default("draft"),
    reviewNote: text("review_note"),
    reviewedById: text("reviewed_by_id").references(() => users.id, { onDelete: "set null" }),
    submittedAt: ts("submitted_at"),
    reviewedAt: ts("reviewed_at"),
    publishedAt: ts("published_at"),
    ...timestamps,
  },
  (t) => [
    index("submissions_campaign_status_idx").on(t.campaignId, t.status),
    index("submissions_influencer_idx").on(t.influencerId),
  ],
);

export const deliverableProofs = pgTable(
  "deliverable_proofs",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    assignmentId: uuid("assignment_id")
      .notNull()
      .references(() => campaignAssignments.id, { onDelete: "cascade" }),
    campaignId: uuid("campaign_id")
      .notNull()
      .references(() => campaigns.id, { onDelete: "cascade" }),
    influencerId: uuid("influencer_id")
      .notNull()
      .references(() => influencerProfiles.id, { onDelete: "cascade" }),
    postUrl: text("post_url").notNull(),
    platform: text("platform").notNull(),
    views: integer("views"),
    saves: integer("saves"),
    shares: integer("shares"),
    likes: integer("likes"),
    usageRights: boolean("usage_rights").notNull().default(false),
    status: proofStatus("status").notNull().default("submitted"),
    reviewNote: text("review_note"),
    ...timestamps,
  },
  (t) => [index("proofs_campaign_status_idx").on(t.campaignId, t.status)],
);
