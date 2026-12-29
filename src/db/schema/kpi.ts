import { bigint, date, index, integer, pgTable, unique, uuid } from "drizzle-orm/pg-core";
import { campaigns } from "./campaigns";
import { contentSubmissions } from "./content";
import { kpiSource, platform } from "./enums";
import { influencerProfiles } from "./influencers";
import { timestamps } from "./_helpers";

export const kpiSnapshots = pgTable(
  "kpi_snapshots",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    influencerId: uuid("influencer_id")
      .notNull()
      .references(() => influencerProfiles.id, { onDelete: "cascade" }),
    campaignId: uuid("campaign_id").references(() => campaigns.id, { onDelete: "cascade" }),
    submissionId: uuid("submission_id").references(() => contentSubmissions.id, { onDelete: "cascade" }),
    platform: platform("platform").notNull(),
    capturedOn: date("captured_on", { mode: "string" }).notNull(),
    followers: integer("followers"),
    views: bigint("views", { mode: "number" }).notNull().default(0),
    likes: integer("likes").notNull().default(0),
    comments: integer("comments").notNull().default(0),
    shares: integer("shares").notNull().default(0),
    saves: integer("saves").notNull().default(0),
    clicks: integer("clicks").notNull().default(0),
    source: kpiSource("source").notNull().default("manual"),
    ...timestamps,
  },
  (t) => [
    unique("kpi_snapshot_uq")
      .on(t.influencerId, t.platform, t.submissionId, t.capturedOn)
      .nullsNotDistinct(),
    index("kpi_campaign_day_idx").on(t.campaignId, t.capturedOn),
  ],
);
