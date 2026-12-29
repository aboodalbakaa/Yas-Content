import type { SocialAccount } from "@/db/schema/influencers";

export type CreatorRosterEntry = {
  email: string;
  avatarUrl: string;
  city: string;
  bio: string;
  socials: SocialAccount[];
};

function social(platform: SocialAccount["platform"], handle: string, followers: number, engagementRateBps: number): SocialAccount {
  const host = platform === "tiktok" ? "https://www.tiktok.com/@" : platform === "youtube" ? "https://www.youtube.com/@" : "https://www.instagram.com/";
  return { platform, handle, url: `${host}${handle}`, followers, engagementRateBps };
}

export const creatorRoster: CreatorRosterEntry[] = [
  {
    email: "maya.chen@creator.example",
    avatarUrl: "/images/creators/maya-chen.webp",
    city: "Toronto, ON",
    bio: "Example creator. Toronto beauty and skincare, filmed in natural light for Canadian routines. Reach Maya at maya.chen@creator.example.",
    socials: [
      social("instagram", "maya.chen.glows", 62000, 480),
      social("tiktok", "maya.chen.glows", 22500, 610),
    ],
  },
  {
    email: "liam.tremblay@creator.example",
    avatarUrl: "/images/creators/liam-tremblay.webp",
    city: "Montreal, QC",
    bio: "Example creator. Montreal food and city nights, bilingual captions. Reach Liam at liam.tremblay@creator.example.",
    socials: [
      social("tiktok", "liamtremblay.eats", 148000, 390),
      social("instagram", "liamtremblay.eats", 54000, 280),
      social("youtube", "liamtremblay.eats", 18600, 210),
    ],
  },
  {
    email: "aisha.rahman@creator.example",
    avatarUrl: "/images/creators/aisha-rahman.webp",
    city: "Toronto, ON",
    bio: "Example creator. Toronto style and occasion dressing, with fit notes for Canadian sizing. Reach Aisha at aisha.rahman@creator.example.",
    socials: [
      social("instagram", "aisharahmanstyle", 91000, 340),
      social("tiktok", "aisharahmanstyle", 47000, 520),
    ],
  },
  {
    email: "noah.fraser@creator.example",
    avatarUrl: "/images/creators/noah-fraser.webp",
    city: "Vancouver, BC",
    bio: "Example creator. Vancouver training and everyday fuel, shot outdoors. Reach Noah at noah.fraser@creator.example.",
    socials: [
      social("tiktok", "noahfraser.fit", 76000, 450),
      social("instagram", "noahfraser.fit", 31000, 290),
      social("youtube", "noahfraser.fit", 12400, 180),
    ],
  },
  {
    email: "chloe.bouchard@creator.example",
    avatarUrl: "/images/creators/chloe-bouchard.webp",
    city: "Montreal, QC",
    bio: "Example creator. Montreal beauty in French and English, short tutorials and get-ready clips. Reach Chloe at chloe.bouchard@creator.example.",
    socials: [
      social("instagram", "chloebouchard.mtl", 41000, 510),
      social("tiktok", "chloebouchard.mtl", 28000, 640),
    ],
  },
  {
    email: "priya.sandhu@creator.example",
    avatarUrl: "/images/creators/priya-sandhu.webp",
    city: "Vancouver, BC",
    bio: "Example creator, still pending YAS approval. Vancouver lifestyle and product first looks. Reach Priya at priya.sandhu@creator.example.",
    socials: [
      social("instagram", "priyasandhu.van", 22000, 430),
      social("tiktok", "priyasandhu.van", 15000, 560),
    ],
  },
];

export function needsCreatorBackfill(profile: { avatarUrl: string | null; socials: { url: string }[] }) {
  if (!profile.avatarUrl || !profile.avatarUrl.startsWith("/images/creators/")) return true;
  if (profile.socials.length < 2) return true;
  return profile.socials.some((item) => item.url.includes(".example"));
}
