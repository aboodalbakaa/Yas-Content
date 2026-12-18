import "server-only";
import { and, eq, sql } from "drizzle-orm";
import { db } from "@/db";
import { campaigns } from "@/db/schema";
import { campaignAssignments, influencerCodes, influencerProfiles } from "@/db/schema/influencers";
import { ApiError } from "@/lib/errors";
import { buildInfluencerCode, isValidCode } from "@/lib/codes";
import { publicAppOrigin } from "@/lib/http-url";
import { trackingUrl } from "@/lib/tracking";
import { issuesReferralCode } from "@/lib/yas-ops";
import { notify, notifyAdmins } from "./notifications";

export async function assignInfluencers(args: {
  campaignId: string;
  influencerIds: string[];
  invitedById: string;
  influencerSplitBpsOverride?: number;
  note?: string;
}) {
  const campaign = await db.query.campaigns.findFirst({ where: eq(campaigns.id, args.campaignId) });
  if (!campaign) throw new ApiError(404, "not_found", "Campaign not found");
  let created = 0;
  let skipped = 0;
  await db.transaction(async (tx) => {
    for (const influencerId of args.influencerIds) {
      const profile = await tx
        .select()
        .from(influencerProfiles)
        .where(eq(influencerProfiles.id, influencerId))
        .limit(1);
      if (!profile[0]) {
        skipped += 1;
        continue;
      }
      const inserted = await tx
        .insert(campaignAssignments)
        .values({
          campaignId: args.campaignId,
          influencerId,
          invitedById: args.invitedById,
          influencerSplitBpsOverride: args.influencerSplitBpsOverride,
          note: args.note,
          status: "invited",
        })
        .onConflictDoNothing()
        .returning();
      if (!inserted[0]) {
        skipped += 1;
        continue;
      }
      created += 1;
      await notify(
        {
          userId: profile[0].userId,
          type: "campaign_invite",
          title: `New campaign: ${campaign.title}`,
          body: "YAS Marketing sent you a ready-made campaign.",
          href: `/app/campaigns/${campaign.id}`,
        },
        tx,
      );
    }
  });
  return { created, skipped };
}

export async function joinCampaign(campaignId: string, userId: string) {
  const appUrl = publicAppOrigin();
  return db.transaction(async (tx) => {
    const profile = await tx.query.influencerProfiles.findFirst({
      where: eq(influencerProfiles.userId, userId),
    });
    if (!profile) throw new ApiError(404, "not_found", "Campaign not found");
    const campaign = await tx.query.campaigns.findFirst({ where: eq(campaigns.id, campaignId) });
    if (!campaign || campaign.status !== "active") throw new ApiError(409, "conflict", "Campaign is not active");
    let assignment = await tx.query.campaignAssignments.findFirst({
      where: and(eq(campaignAssignments.campaignId, campaignId), eq(campaignAssignments.influencerId, profile.id)),
    });
    if (!assignment) {
      if (!campaign.openEnrollment) throw new ApiError(404, "not_found", "Campaign not found");
      const inserted = await tx.insert(campaignAssignments).values({
        campaignId: campaign.id,
        influencerId: profile.id,
        status: "invited",
      }).returning();
      assignment = inserted[0];
    }
    if (!assignment) throw new ApiError(404, "not_found", "Campaign not found");

    const existing = await tx.query.influencerCodes.findFirst({
      where: eq(influencerCodes.assignmentId, assignment.id),
    });
    if (assignment.status === "joined" && (existing || !issuesReferralCode(campaign.kind))) {
      return {
        assignmentId: assignment.id,
        code: existing?.code ?? null,
        trackingUrl: existing ? trackingUrl(appUrl, existing.code) : null,
        masterDiscountCode: existing?.masterDiscountCode ?? null,
        customerDiscountPct: existing?.customerDiscountPct ?? campaign.customerDiscountPct,
      };
    }
    if (assignment.status === "declined" || assignment.status === "removed") {
      throw new ApiError(409, "conflict", "This invitation is closed");
    }

    if (!issuesReferralCode(campaign.kind)) {
      await tx
        .update(campaignAssignments)
        .set({ status: "joined", respondedAt: new Date(), updatedAt: new Date() })
        .where(eq(campaignAssignments.id, assignment.id));
      await notifyAdmins(
        {
          type: "campaign_update",
          title: `${profile.displayName} joined ${campaign.title}`,
          body: "No referral code is required for this campaign type.",
          href: `/admin/campaigns/${campaign.id}`,
        },
        tx,
      );
      return {
        assignmentId: assignment.id,
        code: null,
        trackingUrl: null,
        masterDiscountCode: null,
        customerDiscountPct: campaign.customerDiscountPct,
      };
    }

    const split = assignment.influencerSplitBpsOverride ?? campaign.influencerSplitBps;
    let code = "";
    for (let attempt = 1; attempt <= 5; attempt += 1) {
      const candidate = buildInfluencerCode(profile.handle, campaign.productName, campaign.customerDiscountPct, attempt);
      if (!isValidCode(candidate)) continue;
      await tx.execute(sql`SAVEPOINT code_attempt`);
      try {
        const inserted = await tx
          .insert(influencerCodes)
          .values({
            code: candidate,
            assignmentId: assignment.id,
            campaignId: campaign.id,
            influencerId: profile.id,
            brandPartnerId: campaign.brandPartnerId,
            masterDiscountCode: campaign.masterDiscountCode,
            yasRateBps: campaign.yasRateBps,
            influencerSplitBps: split,
            customerDiscountPct: campaign.customerDiscountPct,
          })
          .returning();
        code = inserted[0]!.code;
        await tx.execute(sql`RELEASE SAVEPOINT code_attempt`);
        break;
      } catch (error) {
        await tx.execute(sql`ROLLBACK TO SAVEPOINT code_attempt`);
        if (pgCode(error) !== "23505") throw error;
      }
    }
    if (!code) throw new ApiError(409, "conflict", "Could not issue a unique code");

    await tx
      .update(campaignAssignments)
      .set({ status: "joined", respondedAt: new Date(), updatedAt: new Date() })
      .where(eq(campaignAssignments.id, assignment.id));

    await notifyAdmins(
      {
        type: "campaign_update",
        title: `${profile.displayName} joined ${campaign.title}`,
        body: `Code ${code} is linked to ${campaign.masterDiscountCode}.`,
        href: `/admin/campaigns/${campaign.id}`,
      },
      tx,
    );

    return {
      assignmentId: assignment.id,
      code,
      trackingUrl: trackingUrl(appUrl, code),
      masterDiscountCode: campaign.masterDiscountCode,
      customerDiscountPct: campaign.customerDiscountPct,
    };
  });
}

export async function declineCampaign(campaignId: string, userId: string, reason?: string) {
  const profile = await db.query.influencerProfiles.findFirst({ where: eq(influencerProfiles.userId, userId) });
  if (!profile) throw new ApiError(404, "not_found", "Campaign not found");
  const updated = await db
    .update(campaignAssignments)
    .set({ status: "declined", respondedAt: new Date(), note: reason, updatedAt: new Date() })
    .where(
      and(
        eq(campaignAssignments.campaignId, campaignId),
        eq(campaignAssignments.influencerId, profile.id),
        eq(campaignAssignments.status, "invited"),
      ),
    )
    .returning();
  if (!updated[0]) throw new ApiError(404, "not_found", "Campaign not found");
  return { status: "declined" as const };
}

function pgCode(error: unknown): string | undefined {
  if (!error || typeof error !== "object") return undefined;
  if ("code" in error && typeof error.code === "string") return error.code;
  if ("cause" in error) return pgCode(error.cause);
  return undefined;
}
