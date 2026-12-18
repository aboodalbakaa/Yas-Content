import { z } from "zod";
import { platforms } from "@/lib/ai/schema";
import { isHttpUrl } from "@/lib/http-url";

export const socialSchema = z.object({
  platform: z.enum(["tiktok", "instagram", "youtube", "snapchat", "x", "facebook", "other"]),
  handle: z.string().min(1).max(80),
  url: z.string().refine(isHttpUrl, "Social links must start with http:// or https://"),
  followers: z.number().int().nonnegative(),
  avgViews: z.number().int().nonnegative().optional(),
  engagementRateBps: z.number().int().min(0).max(10000).optional(),
});

export const profileSchema = z.object({
  displayName: z.string().min(1).max(80),
  handle: z.string().min(2).max(31),
  bio: z.string().max(500).optional(),
  country: z.string().length(2).optional(),
  city: z.string().max(80).optional(),
  languages: z.array(z.string().min(2).max(16)).default([]),
  niches: z.array(z.string().min(1).max(40)).default([]),
  primaryPlatform: socialSchema.shape.platform.optional(),
  socials: z.array(socialSchema).default([]),
  payoutEmail: z.string().email().optional(),
  avatarUrl: z.string().max(500).refine((value) => value.startsWith("/") || isHttpUrl(value), "Use a site path or an http(s) URL").optional().or(z.literal("")),
});

export const brandSchema = z.object({
  name: z.string().min(1).max(120),
  slug: z.string().min(1).max(60).optional(),
  website: z.string().url().optional().or(z.literal("")),
  logoUrl: z.string().optional(),
  contactName: z.string().max(80).optional(),
  contactEmail: z.string().email().optional().or(z.literal("")),
  status: z.enum(["prospect", "active", "paused", "ended"]).optional(),
  currency: z.string().length(3).default("CAD"),
  defaultYasRateBps: z.number().int().min(0).max(10000),
  masterDiscountCode: z.string().min(2).max(40),
  masterAffiliateUrl: z.string().url().optional().or(z.literal("")),
  notes: z.string().max(2000).optional(),
});

export const campaignSchema = z.object({
  brandPartnerId: z.string().uuid(),
  title: z.string().min(1).max(140),
  slug: z.string().min(1).max(80).optional(),
  productName: z.string().min(1).max(120),
  productUrl: z.string().url(),
  productImageUrl: z.string().optional(),
  brief: z.string().min(1).max(8000),
  keyMessages: z.array(z.string()).default([]),
  dos: z.array(z.string()).default([]),
  donts: z.array(z.string()).default([]),
  platforms: z.array(z.enum(platforms)).min(1),
  status: z.enum(["draft", "active", "paused", "ended"]).optional(),
  openEnrollment: z.boolean().optional(),
  yasRateBps: z.number().int().min(0).max(10000).optional(),
  influencerSplitBps: z.number().int().min(0).max(10000),
  customerDiscountPct: z.number().int().min(0).max(100),
  masterDiscountCode: z.string().min(2).max(40).optional(),
  destinationUrlTemplate: z.string().min(8).max(500),
  holdDays: z.number().int().min(0).max(180).optional(),
  startsAt: z.string().datetime().optional(),
  endsAt: z.string().datetime().optional(),
});

export const submissionSchema = z.object({
  campaignId: z.string().uuid(),
  platform: z.enum(platforms),
  title: z.string().max(140).optional(),
  script: z.string().max(8000).optional(),
  caption: z.string().max(2200).optional(),
  postUrl: z.string().url().optional(),
  aiGenerated: z.boolean().default(false),
  submit: z.boolean().default(false),
});
