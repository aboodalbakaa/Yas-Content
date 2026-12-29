import { z } from "zod";

export const platforms = ["tiktok", "instagram", "youtube", "snapchat", "x", "facebook"] as const;
export const formats = ["short_video", "story", "carousel", "long_video", "post"] as const;
export const tones = ["energetic", "authentic", "luxury", "funny", "educational"] as const;

export const generateRequestSchema = z.object({
  campaignId: z.string().uuid(),
  platform: z.enum(platforms),
  format: z.enum(formats),
  tone: z.enum(tones).optional(),
  language: z.string().min(2).max(16).optional(),
  notes: z.string().max(500).optional(),
});

export const contentSchema = z.object({
  hooks: z.array(z.string().min(1)).length(5),
  script: z.object({
    beats: z
      .array(
        z.object({
          label: z.string().min(1),
          seconds: z.number().optional(),
          line: z.string().min(1),
          visual: z.string().min(1),
        }),
      )
      .min(3),
    cta: z.string().min(1),
  }),
  captions: z.array(z.string().min(1)).length(3),
  hashtags: z.array(z.string().min(1)).max(10),
  postIdeas: z.array(z.string().min(1)).length(3),
  disclosure: z.string().min(1),
});

export const refineRequestSchema = z.object({
  productName: z.string().min(1).max(120),
  roughBrief: z.string().min(1).max(4000),
  platforms: z.array(z.enum(platforms)).min(1),
});

export const briefSchema = z.object({
  brief: z.string().min(1),
  keyMessages: z.array(z.string().min(1)).min(3).max(6),
  dos: z.array(z.string().min(1)).min(2),
  donts: z.array(z.string().min(1)).min(2),
});

export type GenerateRequest = z.infer<typeof generateRequestSchema>;
export type ContentDraft = z.infer<typeof contentSchema>;
export type BriefDraft = z.infer<typeof briefSchema>;
