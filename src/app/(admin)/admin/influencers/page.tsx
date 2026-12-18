import { and, eq, inArray, sql } from "drizzle-orm";
import { InfluencerDesk, type DeskCreator } from "@/components/influencer-desk";
import { HubFilters } from "@/components/yas-desk";
import { normalizeLanguages } from "@/lib/yas-ops";
import { db } from "@/db";
import { users } from "@/db/schema";
import { campaigns } from "@/db/schema/campaigns";
import { campaignAssignments, influencerCodes, influencerProfiles } from "@/db/schema/influencers";
import { kpiSnapshots } from "@/db/schema/kpi";
import { payoutLedger } from "@/db/schema/ledger";
import { salesEvents } from "@/db/schema/sales";
import { formatMoney } from "@/lib/money";
import { requireRole } from "@/server/auth/guards";

export default async function InfluencersPage() {
  await requireRole("admin");
  const people = await db
    .select({ profile: influencerProfiles, email: users.email })
    .from(influencerProfiles)
    .innerJoin(users, eq(users.id, influencerProfiles.userId))
    .orderBy(influencerProfiles.displayName);
  const ids = people.map((row) => row.profile.id);
  const enrollments = ids.length
    ? await db
      .select({ assignment: campaignAssignments, campaign: campaigns.title, code: influencerCodes.code })
      .from(campaignAssignments)
      .innerJoin(campaigns, eq(campaigns.id, campaignAssignments.campaignId))
      .leftJoin(influencerCodes, eq(influencerCodes.assignmentId, campaignAssignments.id))
      .where(inArray(campaignAssignments.influencerId, ids))
    : [];
  const proofs = ids.length ? await db.select().from(kpiSnapshots).where(inArray(kpiSnapshots.influencerId, ids)) : [];
  const payouts = ids.length
    ? await db.select().from(payoutLedger).where(and(inArray(payoutLedger.influencerId, ids), eq(payoutLedger.entryType, "influencer_commission")))
    : [];
  const sales = ids.length
    ? await db
      .select({
        influencerId: salesEvents.influencerId,
        currency: salesEvents.currency,
        net: sql<string>`coalesce(sum(case when ${salesEvents.eventType} = 'sale' then ${salesEvents.amountMinor} else -${salesEvents.amountMinor} end), 0)::bigint`,
      })
      .from(salesEvents)
      .where(and(inArray(salesEvents.influencerId, ids), eq(salesEvents.attributionStatus, "attributed")))
      .groupBy(salesEvents.influencerId, salesEvents.currency)
    : [];

  const creators: DeskCreator[] = people.map(({ profile, email }) => {
    const mine = enrollments.filter((row) => row.assignment.influencerId === profile.id);
    const active = mine.filter((row) => row.assignment.status === "joined" || row.assignment.status === "completed").length;
    const saleRows = sales.filter((row) => row.influencerId === profile.id);
    const payRows = payouts.filter((row) => row.influencerId === profile.id);
    const commission = payRows.reduce((sum, row) => sum + row.amountMinor, 0);
    const currency = (saleRows[0]?.currency ?? payRows[0]?.currency ?? "CAD").trim();
    const net = saleRows.reduce((sum, row) => sum + Number(row.net), 0);
    return {
      id: profile.id,
      name: profile.displayName,
      email,
      handle: profile.handle,
      city: profile.city ?? "",
      bio: profile.bio ?? "",
      niches: profile.niches,
      avatarUrl: profile.avatarUrl,
      followers: profile.totalFollowers,
      engagementPct: `${(profile.avgEngagementBps / 100).toFixed(2)}%`,
      campaigns: active,
      salesLabel: formatMoney(net, currency),
      commissionLabel: formatMoney(commission, currency),
      status: profile.deskStatus,
      hub: profile.hub,
      inPerson: profile.inPerson,
      languages: normalizeLanguages(profile.languages).length ? normalizeLanguages(profile.languages) : profile.languages,
      hstRegistered: profile.hstRegistered,
      socials: profile.socials.map((social) => ({
        platform: social.platform,
        handle: social.handle,
        url: social.url,
        followers: social.followers,
      })),
      enrollments: mine.map((row) => ({
        campaign: row.campaign,
        status: row.assignment.status,
        code: row.code,
        link: row.code ? `/r/${row.code}` : null,
      })),
      proofs: proofs.filter((row) => row.influencerId === profile.id).map((row) => ({
        title: row.capturedOn,
        when: row.capturedOn,
        views: row.views,
        likes: row.likes,
      })),
      payouts: payRows.map((row) => ({ label: formatMoney(row.amountMinor, row.currency), status: row.status })),
    };
  });

  return (
    <div className="space-y-4">
      <h1 className="h-app">Influencers</h1>
      <HubFilters creators={creators}>
        {(ids) => <InfluencerDesk creators={creators.filter((creator) => ids.includes(creator.id))} />}
      </HubFilters>
    </div>
  );
}
