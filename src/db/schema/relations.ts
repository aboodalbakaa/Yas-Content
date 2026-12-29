import { relations } from "drizzle-orm";
import { users } from "./auth";
import { brandPartners } from "./brands";
import { campaigns } from "./campaigns";
import { contentSubmissions } from "./content";
import { campaignAssignments, influencerCodes, influencerProfiles, linkClicks } from "./influencers";
import { kpiSnapshots } from "./kpi";
import { payoutLedger } from "./ledger";
import { notifications } from "./notifications";
import { salesEvents } from "./sales";

export const usersRelations = relations(users, ({ one, many }) => ({
  profile: one(influencerProfiles, { fields: [users.id], references: [influencerProfiles.userId] }),
  notifications: many(notifications),
}));

export const brandRelations = relations(brandPartners, ({ many }) => ({
  campaigns: many(campaigns),
  codes: many(influencerCodes),
  sales: many(salesEvents),
}));

export const campaignRelations = relations(campaigns, ({ one, many }) => ({
  brand: one(brandPartners, { fields: [campaigns.brandPartnerId], references: [brandPartners.id] }),
  assignments: many(campaignAssignments),
  codes: many(influencerCodes),
  submissions: many(contentSubmissions),
  sales: many(salesEvents),
}));

export const profileRelations = relations(influencerProfiles, ({ one, many }) => ({
  user: one(users, { fields: [influencerProfiles.userId], references: [users.id] }),
  assignments: many(campaignAssignments),
  codes: many(influencerCodes),
  submissions: many(contentSubmissions),
  kpis: many(kpiSnapshots),
}));

export const assignmentRelations = relations(campaignAssignments, ({ one, many }) => ({
  campaign: one(campaigns, { fields: [campaignAssignments.campaignId], references: [campaigns.id] }),
  influencer: one(influencerProfiles, {
    fields: [campaignAssignments.influencerId],
    references: [influencerProfiles.id],
  }),
  code: one(influencerCodes, {
    fields: [campaignAssignments.id],
    references: [influencerCodes.assignmentId],
  }),
  submissions: many(contentSubmissions),
}));

export const codeRelations = relations(influencerCodes, ({ one, many }) => ({
  assignment: one(campaignAssignments, {
    fields: [influencerCodes.assignmentId],
    references: [campaignAssignments.id],
  }),
  campaign: one(campaigns, { fields: [influencerCodes.campaignId], references: [campaigns.id] }),
  influencer: one(influencerProfiles, {
    fields: [influencerCodes.influencerId],
    references: [influencerProfiles.id],
  }),
  brand: one(brandPartners, { fields: [influencerCodes.brandPartnerId], references: [brandPartners.id] }),
  clicks: many(linkClicks),
  sales: many(salesEvents),
}));

export const submissionRelations = relations(contentSubmissions, ({ one, many }) => ({
  assignment: one(campaignAssignments, {
    fields: [contentSubmissions.assignmentId],
    references: [campaignAssignments.id],
  }),
  campaign: one(campaigns, { fields: [contentSubmissions.campaignId], references: [campaigns.id] }),
  influencer: one(influencerProfiles, {
    fields: [contentSubmissions.influencerId],
    references: [influencerProfiles.id],
  }),
  kpis: many(kpiSnapshots),
}));

export const salesRelations = relations(salesEvents, ({ one, many }) => ({
  brand: one(brandPartners, { fields: [salesEvents.brandPartnerId], references: [brandPartners.id] }),
  campaign: one(campaigns, { fields: [salesEvents.campaignId], references: [campaigns.id] }),
  code: one(influencerCodes, { fields: [salesEvents.influencerCodeId], references: [influencerCodes.id] }),
  influencer: one(influencerProfiles, {
    fields: [salesEvents.influencerId],
    references: [influencerProfiles.id],
  }),
  parent: one(salesEvents, { fields: [salesEvents.parentSaleEventId], references: [salesEvents.id] }),
  ledger: many(payoutLedger),
}));

export const ledgerRelations = relations(payoutLedger, ({ one }) => ({
  sale: one(salesEvents, { fields: [payoutLedger.saleEventId], references: [salesEvents.id] }),
  brand: one(brandPartners, { fields: [payoutLedger.brandPartnerId], references: [brandPartners.id] }),
  campaign: one(campaigns, { fields: [payoutLedger.campaignId], references: [campaigns.id] }),
  influencer: one(influencerProfiles, {
    fields: [payoutLedger.influencerId],
    references: [influencerProfiles.id],
  }),
}));

export const notificationRelations = relations(notifications, ({ one }) => ({
  user: one(users, { fields: [notifications.userId], references: [users.id] }),
}));
