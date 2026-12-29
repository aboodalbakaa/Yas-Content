import "server-only";
import { eq } from "drizzle-orm";
import { db } from "@/db";
import { users } from "@/db/schema";
import { influencerProfiles } from "@/db/schema/influencers";
import { summarizeSocials } from "@/server/services/profiles";
import { creatorRoster, needsCreatorBackfill } from "@/server/creator-roster";

export async function backfillCreatorProfiles() {
  let updated = 0;
  for (const entry of creatorRoster) {
    const [user] = await db.select({ id: users.id }).from(users).where(eq(users.email, entry.email)).limit(1);
    if (!user) continue;
    const profile = await db.query.influencerProfiles.findFirst({ where: eq(influencerProfiles.userId, user.id) });
    if (!profile || !needsCreatorBackfill(profile)) continue;
    const stats = summarizeSocials(entry.socials);
    await db.update(influencerProfiles).set({
      avatarUrl: entry.avatarUrl,
      bio: entry.bio,
      city: entry.city,
      socials: entry.socials,
      primaryPlatform: entry.socials[0]?.platform ?? profile.primaryPlatform,
      totalFollowers: stats.totalFollowers,
      avgEngagementBps: stats.avgEngagementBps,
      updatedAt: new Date(),
    }).where(eq(influencerProfiles.id, profile.id));
    updated += 1;
  }
  return { updated };
}
