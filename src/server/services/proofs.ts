import "server-only";
import { and, eq } from "drizzle-orm";
import { db } from "@/db";
import { campaigns, deliverableProofs } from "@/db/schema";
import { campaignAssignments, influencerProfiles } from "@/db/schema/influencers";
import { ApiError } from "@/lib/errors";
import { isCreatorPostUrl } from "@/lib/yas-ops";

const reviewStates = ["coordinator_ok", "approved", "needs_revision"] as const;

function metric(value: number | null | undefined) {
  if (value === null || value === undefined) return null;
  if (!Number.isInteger(value) || value < 0) throw new ApiError(400, "invalid_request", "Metrics must be whole numbers");
  return value;
}

export async function submitDeliverable(input: {
  campaignId: string;
  userId: string;
  postUrl: string;
  views?: number | null;
  saves?: number | null;
  shares?: number | null;
  likes?: number | null;
  usageRights: boolean;
}) {
  if (!isCreatorPostUrl(input.postUrl)) {
    throw new ApiError(400, "invalid_request", "Post URL must be an https Instagram or TikTok link");
  }
  const profile = await db.query.influencerProfiles.findFirst({ where: eq(influencerProfiles.userId, input.userId) });
  if (!profile) throw new ApiError(404, "not_found", "Campaign not found");
  const assignment = await db.query.campaignAssignments.findFirst({
    where: and(eq(campaignAssignments.campaignId, input.campaignId), eq(campaignAssignments.influencerId, profile.id), eq(campaignAssignments.status, "joined")),
  });
  if (!assignment) throw new ApiError(404, "not_found", "Join the campaign before sending proof");
  const host = new URL(input.postUrl).hostname.toLowerCase();
  const [row] = await db.insert(deliverableProofs).values({
    assignmentId: assignment.id,
    campaignId: input.campaignId,
    influencerId: profile.id,
    postUrl: input.postUrl,
    platform: host.includes("tiktok") ? "tiktok" : "instagram",
    views: metric(input.views),
    saves: metric(input.saves),
    shares: metric(input.shares),
    likes: metric(input.likes),
    usageRights: input.usageRights,
    status: "submitted",
  }).returning();
  return row;
}

export async function reviewProof(id: string, status: string) {
  if (!reviewStates.includes(status as (typeof reviewStates)[number])) {
    throw new ApiError(400, "invalid_request", "Unknown review status");
  }
  const [row] = await db.update(deliverableProofs).set({
    status: status as (typeof reviewStates)[number],
    updatedAt: new Date(),
  }).where(eq(deliverableProofs.id, id)).returning();
  if (!row) throw new ApiError(404, "not_found", "Deliverable not found");
  return row;
}

export async function updateAssignmentOps(input: { campaignId: string; userId: string; shippingStatus?: string; checkedIn?: boolean }) {
  const profile = await db.query.influencerProfiles.findFirst({ where: eq(influencerProfiles.userId, input.userId) });
  if (!profile) throw new ApiError(404, "not_found", "Campaign not found");
  const campaign = await db.query.campaigns.findFirst({ where: eq(campaigns.id, input.campaignId) });
  if (!campaign) throw new ApiError(404, "not_found", "Campaign not found");
  const [row] = await db.update(campaignAssignments).set({
    shippingStatus: input.shippingStatus?.slice(0, 240) ?? undefined,
    checkedIn: input.checkedIn,
    updatedAt: new Date(),
  }).where(and(eq(campaignAssignments.campaignId, input.campaignId), eq(campaignAssignments.influencerId, profile.id), eq(campaignAssignments.status, "joined"))).returning();
  if (!row) throw new ApiError(404, "not_found", "Join the campaign first");
  return row;
}
