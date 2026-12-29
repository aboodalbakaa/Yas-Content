import type { formats, platforms } from "./schema";

type PlatformId = (typeof platforms)[number];
type FormatId = (typeof formats)[number];

export type PlatformProfile = {
  label: string;
  aspect: string;
  hookWindow: string;
  captionLimit: number;
  style: string;
};

export const platformProfiles: Record<PlatformId, PlatformProfile> = {
  tiktok: {
    label: "TikTok",
    aspect: "9:16",
    hookWindow: "first 1–2 seconds",
    captionLimit: 150,
    style: "spoken, fast, native, on-screen text",
  },
  instagram: {
    label: "Instagram",
    aspect: "4:5 or 9:16",
    hookWindow: "first frame and first line",
    captionLimit: 220,
    style: "warm, visual, save-worthy",
  },
  youtube: {
    label: "YouTube",
    aspect: "16:9 or 9:16 Shorts",
    hookWindow: "first 5 seconds",
    captionLimit: 200,
    style: "clear chapters, proof, then offer",
  },
  snapchat: {
    label: "Snapchat",
    aspect: "9:16",
    hookWindow: "first second",
    captionLimit: 80,
    style: "casual, friend-to-friend, sticker-friendly",
  },
  x: {
    label: "X",
    aspect: "16:9 or 1:1",
    hookWindow: "first 8 words",
    captionLimit: 240,
    style: "tight, specific, one idea",
  },
  facebook: {
    label: "Facebook",
    aspect: "4:5",
    hookWindow: "first two lines",
    captionLimit: 250,
    style: "plain language, community, practical",
  },
};

export const formatNotes: Record<FormatId, string> = {
  short_video: "15–30s vertical video",
  story: "ephemeral story frames",
  carousel: "5–7 swipe cards",
  long_video: "60–180s with a mid-roll reminder",
  post: "single image or text post",
};
