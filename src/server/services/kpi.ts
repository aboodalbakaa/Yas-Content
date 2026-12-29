import "server-only";
import { sql } from "drizzle-orm";
import { db } from "@/db";
import { kpiSnapshots } from "@/db/schema/kpi";

export async function upsertKpi(values: typeof kpiSnapshots.$inferInsert) {
  const [row] = await db
    .insert(kpiSnapshots)
    .values(values)
    .onConflictDoUpdate({
      target: [kpiSnapshots.influencerId, kpiSnapshots.platform, kpiSnapshots.submissionId, kpiSnapshots.capturedOn],
      set: {
        campaignId: values.campaignId,
        followers: values.followers,
        views: values.views,
        likes: values.likes,
        comments: values.comments,
        shares: values.shares,
        saves: values.saves,
        clicks: values.clicks,
        source: values.source,
        updatedAt: new Date(),
      },
      setWhere: sql`true`,
    })
    .returning();
  return row;
}
