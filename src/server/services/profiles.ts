import "server-only";
import { eq } from "drizzle-orm";
import { db } from "@/db";
import { accounts, sessions, users } from "@/db/schema";
import { influencerProfiles, type SocialAccount } from "@/db/schema/influencers";
import { payoutLedger } from "@/db/schema/ledger";
import { salesEvents } from "@/db/schema/sales";
import { ApiError } from "@/lib/errors";
import { isSiteImagePath } from "@/lib/http-url";

export function summarizeSocials(socials: SocialAccount[]) {
  const totalFollowers = socials.reduce((sum, social) => sum + (social.followers || 0), 0);
  const weighted = socials.reduce((sum, social) => sum + (social.engagementRateBps || 0) * (social.followers || 1), 0);
  const weight = socials.reduce((sum, social) => sum + (social.followers || 1), 0);
  return {
    totalFollowers,
    avgEngagementBps: weight ? Math.round(weighted / weight) : 0,
  };
}

export async function saveProfile(
  userId: string,
  input: {
    displayName: string;
    handle: string;
    bio?: string;
    country?: string;
    city?: string;
    languages: string[];
    niches: string[];
    primaryPlatform?: SocialAccount["platform"];
    socials: SocialAccount[];
    payoutEmail?: string;
    avatarUrl?: string;
    hub?: string;
    inPerson?: boolean;
    hstRegistered?: boolean;
    hstNumber?: string;
  },
) {
  const handle = input.handle.trim().toLowerCase();
  if (!/^[a-z0-9][a-z0-9._-]{1,30}$/.test(handle)) {
    throw new ApiError(400, "invalid_request", "Handle must be 2–31 lowercase letters, numbers, dots or dashes");
  }
  const stats = summarizeSocials(input.socials);
  const existing = await db.query.influencerProfiles.findFirst({ where: eq(influencerProfiles.userId, userId) });
  const complete = input.socials.length > 0 && input.niches.length > 0;
  const values = {
    displayName: input.displayName.trim(),
    handle,
    bio: input.bio ?? null,
    country: input.country?.toUpperCase() ?? null,
    city: input.city ?? null,
    languages: input.languages,
    niches: input.niches,
    primaryPlatform: input.primaryPlatform ?? input.socials[0]?.platform ?? null,
    socials: input.socials,
    payoutEmail: input.payoutEmail ?? null,
    avatarUrl: input.avatarUrl ? (isSiteImagePath(input.avatarUrl) ? input.avatarUrl : null) : input.avatarUrl === "" ? null : existing?.avatarUrl ?? null,
    hub: input.hub ?? existing?.hub ?? "Other",
    inPerson: input.inPerson ?? existing?.inPerson ?? false,
    hstRegistered: input.hstRegistered ?? existing?.hstRegistered ?? false,
    hstNumber: input.hstRegistered ? input.hstNumber || existing?.hstNumber || null : null,
    totalFollowers: stats.totalFollowers,
    avgEngagementBps: stats.avgEngagementBps,
    onboardingCompletedAt: existing?.onboardingCompletedAt ?? (complete ? new Date() : null),
    updatedAt: new Date(),
  };
  if (existing) {
    const [row] = await db.update(influencerProfiles).set(values).where(eq(influencerProfiles.id, existing.id)).returning();
    return row;
  }
  const [row] = await db.insert(influencerProfiles).values({ userId, ...values }).returning();
  return row;
}

export async function detachCreatorRecords(userId: string) {
  const profile = await db.query.influencerProfiles.findFirst({ where: eq(influencerProfiles.userId, userId) });
  if (!profile) return;
  const { salesEvents } = await import("@/db/schema/sales");
  const { contentSubmissions } = await import("@/db/schema/content");
  const { kpiSnapshots } = await import("@/db/schema/kpi");
  const { and } = await import("drizzle-orm");
  await db.delete(payoutLedger).where(eq(payoutLedger.influencerId, profile.id));
  await db.delete(salesEvents).where(and(eq(salesEvents.influencerId, profile.id), eq(salesEvents.eventType, "refund")));
  await db.delete(salesEvents).where(eq(salesEvents.influencerId, profile.id));
  await db.delete(kpiSnapshots).where(eq(kpiSnapshots.influencerId, profile.id));
  await db.delete(contentSubmissions).where(eq(contentSubmissions.influencerId, profile.id));
  const { influencerCodes, campaignAssignments } = await import("@/db/schema/influencers");
  await db.delete(influencerCodes).where(eq(influencerCodes.influencerId, profile.id));
  await db.delete(campaignAssignments).where(eq(campaignAssignments.influencerId, profile.id));
}

export async function creatorHasFinancialHistory(userId: string) {
  const profile = await db.query.influencerProfiles.findFirst({ where: eq(influencerProfiles.userId, userId) });
  if (!profile) return false;
  const financial = await db
    .select({ id: payoutLedger.id })
    .from(payoutLedger)
    .where(eq(payoutLedger.influencerId, profile.id))
    .limit(1);
  if (financial.length) return true;
  const sales = await db.select({ id: salesEvents.id }).from(salesEvents).where(eq(salesEvents.influencerId, profile.id)).limit(1);
  return sales.length > 0;
}

async function anonymizeCreatorAccount(userId: string) {
  const profile = await db.query.influencerProfiles.findFirst({ where: eq(influencerProfiles.userId, userId) });
  await db.delete(sessions).where(eq(sessions.userId, userId));
  await db.delete(accounts).where(eq(accounts.userId, userId));
  if (profile) {
    await db
      .update(influencerProfiles)
      .set({
        displayName: "Deleted creator",
        handle: `deleted-${userId.replace(/[^a-z0-9]/gi, "").slice(0, 24) || "creator"}`,
        bio: null,
        avatarUrl: null,
        socials: [],
        payoutEmail: null,
        city: null,
        hstNumber: null,
        languages: [],
        updatedAt: new Date(),
      })
      .where(eq(influencerProfiles.id, profile.id));
  }
  await db
    .update(users)
    .set({
      name: "Deleted user",
      email: `deleted+${userId}@invalid.example`,
      image: null,
      updatedAt: new Date(),
    })
    .where(eq(users.id, userId));
}

export async function deleteOwnAccount(userId: string) {
  if (await creatorHasFinancialHistory(userId)) {
    await anonymizeCreatorAccount(userId);
    return;
  }
  await detachCreatorRecords(userId);
  await db.delete(sessions).where(eq(sessions.userId, userId));
  await db.delete(users).where(eq(users.id, userId));
}
