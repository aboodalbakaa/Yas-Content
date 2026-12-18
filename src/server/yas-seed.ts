import { randomBytes, randomUUID } from "crypto";
import { kindForSlug, hubFromCity } from "@/lib/yas-ops";
import { sql } from "drizzle-orm";
import { db } from "@/db";
import { users } from "@/db/schema";
import { brandPartners } from "@/db/schema/brands";
import { campaigns } from "@/db/schema/campaigns";
import { contentSubmissions } from "@/db/schema/content";
import { campaignAssignments, influencerCodes, influencerProfiles } from "@/db/schema/influencers";
import { kpiSnapshots } from "@/db/schema/kpi";
import { payoutLedger } from "@/db/schema/ledger";
import { salesEvents } from "@/db/schema/sales";
import seed from "@/db/yas-real-seed.json";

type Brand = (typeof seed.brands)[number];
type Campaign = (typeof seed.campaigns)[number];
type Influencer = (typeof seed.influencers)[number];

function bps(percent: number) {
  return Math.round(percent * 100);
}

function assignmentStatus(status: string) {
  if (status === "joined" || status === "completed" || status === "declined" || status === "removed") return status;
  return "invited" as const;
}

function platformOf(value: string) {
  if (value === "tiktok" || value === "youtube" || value === "snapchat" || value === "x" || value === "facebook" || value === "other") return value;
  return "instagram" as const;
}

function submissionStatus(status: string) {
  if (status === "draft" || status === "changes_requested" || status === "approved" || status === "rejected" || status === "live") return status;
  return "submitted" as const;
}

function attributionOf(status: string) {
  if (status === "house" || status === "unattributed" || status === "needs_review") return status;
  return "attributed" as const;
}

function ledgerStatus(status: string) {
  if (status === "approved" || status === "paid") return status;
  return "pending" as const;
}

function entryTypeOf(value: string) {
  if (value === "influencer_commission" || value === "yas_net") return value;
  return "brand_commission" as const;
}

function partyOf(value: string) {
  if (value === "yas" || value === "influencer") return value;
  return "brand" as const;
}

export async function seedYasStarterDataIfEmpty() {
  return db.transaction(async (tx) => {
    await tx.execute(sql`select pg_advisory_xact_lock(84202617)`);
    const [count] = await tx.select({ total: sql<number>`count(*)::int` }).from(brandPartners);
    if (Number(count?.total ?? 0) > 0) return { seeded: false as const };

    const [admin] = await tx.select({ id: users.id }).from(users).where(sql`${users.role} = 'admin'`).limit(1);
    const brandIds = new Map<string, string>();
    const campaignIds = new Map<string, string>();
    const profileIds = new Map<string, string>();
    const userIds = new Map<string, string>();
    const assignmentIds = new Map<string, string>();
    const codeIds = new Map<string, string>();
    const saleIds = new Map<string, string>();

    for (const brand of seed.brands as Brand[]) {
      const campaign = (seed.campaigns as Campaign[]).find((item) => item.brandKey === brand.key);
      const id = randomUUID();
      brandIds.set(brand.key, id);
      await tx.insert(brandPartners).values({
        id,
        name: brand.name,
        slug: brand.slug,
        website: brand.website,
        logoUrl: brand.logoUrl,
        contactName: "YAS Marketing",
        status: "active" as const,
        currency: brand.currency,
        defaultYasRateBps: bps(brand.defaultCommissionRate),
        masterDiscountCode: campaign?.masterDiscountCode ?? "YAS",
        notes: brand.description,
        createdById: admin?.id,
      });
    }

    for (const campaign of seed.campaigns as Campaign[]) {
      const id = randomUUID();
      campaignIds.set(campaign.key, id);
      await tx.insert(campaigns).values({
        id,
        brandPartnerId: brandIds.get(campaign.brandKey)!,
        title: campaign.title,
        slug: campaign.slug,
        productName: campaign.productName,
        productUrl: campaign.productUrl,
        brief: campaign.brief,
        keyMessages: campaign.keyMessages,
        dos: campaign.dos,
        donts: campaign.donts,
        platforms: campaign.platforms.map(platformOf),
        status: campaign.status === "draft" || campaign.status === "paused" || campaign.status === "ended" ? campaign.status : "active",
        kind: kindForSlug(campaign.slug) ?? "affiliate",
        recapToken: randomBytes(24).toString("hex"),
        eventCity: campaign.slug === "reitmans-holiday-layers" ? "Toronto / GTA" : campaign.slug === "naan-kabob-ramadan-iftar" ? "Montreal" : null,
        eventStartsAt: campaign.slug === "reitmans-holiday-layers" ? new Date("2026-12-14T18:00:00Z") : null,
        shippingNote: campaign.slug === "sahajan-radiance-ritual" ? "Ship the ritual kit to the creator after they join." : campaign.slug === "fuze-iced-tea-flavour-tour" ? "Send the flavour pack to the creator hub address." : null,
        currency: campaign.currency,
        yasRateBps: campaign.yasRateBps,
        influencerSplitBps: campaign.influencerSplitBps,
        customerDiscountPct: campaign.customerDiscountPct,
        masterDiscountCode: campaign.masterDiscountCode,
        destinationUrlTemplate: campaign.destinationUrlTemplate,
        holdDays: campaign.holdDays,
        startsAt: campaign.startsAt ? new Date(campaign.startsAt) : null,
        endsAt: campaign.endsAt ? new Date(campaign.endsAt) : null,
        createdById: admin?.id,
      });
    }

    for (const person of seed.influencers as Influencer[]) {
      const userId = `example_${person.key}`;
      userIds.set(person.key, userId);
      await tx.insert(users).values({
        id: userId,
        name: person.displayName,
        email: person.email,
        emailVerified: person.onboardingCompleted,
        role: "influencer",
      });
      const profileId = randomUUID();
      profileIds.set(person.key, profileId);
      await tx.insert(influencerProfiles).values({
        id: profileId,
        userId,
        displayName: person.displayName,
        handle: person.handle,
        bio: person.bio,
        country: person.country,
        city: person.city,
        hub: hubFromCity(person.city),
        inPerson: person.city.includes("Montreal") || person.city.includes("Toronto"),
        languages: person.languages,
        niches: person.niches,
        primaryPlatform: platformOf(person.primaryPlatform),
        socials: person.socials.map((item) => ({ ...item, platform: platformOf(item.platform) })),
        totalFollowers: person.totalFollowers,
        avgEngagementBps: person.avgEngagementBps,
        payoutEmail: person.payoutEmail,
        onboardingCompletedAt: person.onboardingCompleted ? new Date("2026-11-01T00:00:00Z") : null,
      });
    }

    for (const enrollment of seed.enrollments) {
      const id = randomUUID();
      assignmentIds.set(enrollment.key, id);
      const campaign = (seed.campaigns as Campaign[]).find((item) => item.key === enrollment.campaignKey)!;
      await tx.insert(campaignAssignments).values({
        id,
        campaignId: campaignIds.get(enrollment.campaignKey)!,
        influencerId: profileIds.get(enrollment.influencerKey)!,
        status: assignmentStatus(enrollment.status),
        invitedAt: new Date("2026-11-01T00:00:00Z"),
        respondedAt: enrollment.status === "invited" ? null : new Date("2026-11-03T00:00:00Z"),
      });
      if (enrollment.childDiscountCode) {
        const codeId = randomUUID();
        codeIds.set(enrollment.key, codeId);
        await tx.insert(influencerCodes).values({
          id: codeId,
          code: enrollment.childDiscountCode,
          assignmentId: id,
          campaignId: campaignIds.get(enrollment.campaignKey)!,
          influencerId: profileIds.get(enrollment.influencerKey)!,
          brandPartnerId: brandIds.get(enrollment.brandKey)!,
          masterDiscountCode: enrollment.masterDiscountCode,
          yasRateBps: campaign.yasRateBps,
          influencerSplitBps: campaign.influencerSplitBps,
          customerDiscountPct: enrollment.customerDiscountPct,
          isActive: enrollment.codeActive !== false,
          clickCount: seed.kpiProofs.filter((item) => item.enrollmentKey === enrollment.key).reduce((sum, item) => sum + item.clicks, 0),
        });
      }
    }

    for (const proof of seed.kpiProofs) {
      const submissionId = randomUUID();
      const published = proof.submissionStatus === "live" || proof.submissionStatus === "approved";
      await tx.insert(contentSubmissions).values({
        id: submissionId,
        assignmentId: assignmentIds.get(proof.enrollmentKey)!,
        campaignId: campaignIds.get(proof.campaignKey)!,
        influencerId: profileIds.get(proof.influencerKey)!,
        platform: platformOf(proof.platform),
        title: proof.title,
        postUrl: proof.postUrl,
        status: submissionStatus(proof.submissionStatus),
        submittedAt: new Date(`${proof.capturedOn}T12:00:00Z`),
        reviewedAt: published ? new Date(`${proof.capturedOn}T18:00:00Z`) : null,
        publishedAt: proof.submissionStatus === "live" ? new Date(`${proof.capturedOn}T18:00:00Z`) : null,
        reviewedById: published ? admin?.id : null,
      });
      await tx.insert(kpiSnapshots).values({
        influencerId: profileIds.get(proof.influencerKey)!,
        campaignId: campaignIds.get(proof.campaignKey)!,
        submissionId,
        platform: platformOf(proof.platform),
        capturedOn: proof.capturedOn,
        views: proof.views,
        likes: proof.likes,
        comments: proof.comments,
        shares: proof.shares,
        saves: proof.saves,
        clicks: proof.clicks,
        source: "seed",
      });
    }

    for (const sale of seed.conversions) {
      const id = randomUUID();
      saleIds.set(sale.key, id);
      const campaign = (seed.campaigns as Campaign[]).find((item) => item.key === sale.campaignKey);
      await tx.insert(salesEvents).values({
        id,
        brandPartnerId: brandIds.get(sale.brandKey)!,
        campaignId: campaignIds.get(sale.campaignKey)!,
        influencerCodeId: codeIds.get(sale.enrollmentKey),
        influencerId: profileIds.get(sale.influencerKey)!,
        eventType: "sale",
        source: "seed",
        externalOrderId: sale.externalOrderId,
        externalEventId: sale.externalEventId,
        occurredAt: new Date(sale.occurredAt),
        currency: sale.currency,
        amountMinor: sale.amountMinor,
        grossAmountMinor: sale.grossAmountMinor,
        discountAmountMinor: sale.discountAmountMinor,
        discountCodesRaw: sale.matchedCode ? [sale.matchedCode] : [],
        matchedCode: sale.matchedCode,
        attributionStatus: attributionOf(sale.attributionStatus),
        appliedYasRateBps: campaign?.yasRateBps,
        appliedSplitBps: campaign?.influencerSplitBps,
        holdDays: campaign?.holdDays,
      });
    }

    for (const refund of seed.refunds) {
      const id = randomUUID();
      saleIds.set(refund.key, id);
      await tx.insert(salesEvents).values({
        id,
        brandPartnerId: brandIds.get(refund.brandKey)!,
        campaignId: campaignIds.get(refund.campaignKey)!,
        influencerCodeId: codeIds.get(refund.enrollmentKey),
        influencerId: profileIds.get(refund.influencerKey)!,
        parentSaleEventId: saleIds.get(refund.parentSaleKey),
        eventType: "refund",
        source: "seed",
        externalOrderId: refund.externalOrderId,
        externalEventId: refund.externalEventId,
        occurredAt: new Date(refund.occurredAt),
        currency: refund.currency,
        amountMinor: refund.amountMinor,
        matchedCode: refund.matchedCode,
        discountCodesRaw: refund.matchedCode ? [refund.matchedCode] : [],
        attributionStatus: attributionOf(refund.attributionStatus),
        reviewReason: refund.note,
      });
    }

    const batches = new Map(seed.payoutBatches.map((batch) => [batch.key, batch]));
    for (const entry of seed.ledgerEntries) {
      const sale = seed.conversions.find((item) => item.key === entry.saleKey) ?? seed.refunds.find((item) => item.key === entry.saleKey);
      const occurredAt = sale ? new Date(sale.occurredAt) : new Date("2026-11-01T00:00:00Z");
      const batch = entry.payoutBatchKey ? batches.get(entry.payoutBatchKey) : undefined;
      await tx.insert(payoutLedger).values({
        saleEventId: saleIds.get(entry.saleKey)!,
        brandPartnerId: brandIds.get(entry.brandKey)!,
        campaignId: campaignIds.get(entry.campaignKey),
        influencerId: profileIds.get(entry.influencerKey),
        entryType: entryTypeOf(entry.entryType),
        fromParty: partyOf(entry.fromParty),
        toParty: partyOf(entry.toParty),
        amountMinor: entry.amountMinor,
        currency: entry.currency,
        status: ledgerStatus(entry.status),
        eligibleAt: occurredAt,
        approvedAt: entry.status === "pending" ? null : batch?.approvedAt ? new Date(batch.approvedAt) : occurredAt,
        paidAt: entry.status === "paid" && batch?.paidAt ? new Date(batch.paidAt) : null,
        payoutReference: entry.status === "paid" ? batch?.payoutReference : null,
        approvedById: entry.status === "pending" ? null : admin?.id,
        paidById: entry.status === "paid" ? admin?.id : null,
      });
    }

    return {
      seeded: true as const,
      brands: seed.brands.length,
      campaigns: seed.campaigns.length,
      influencers: seed.influencers.length,
    };
  });
}
