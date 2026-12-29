export const CAMPAIGN_KINDS = ["paid_ugc", "seeding", "event", "affiliate"] as const;
export type CampaignKind = (typeof CAMPAIGN_KINDS)[number];

export const CAMPAIGN_KIND_LABEL: Record<CampaignKind, string> = {
  paid_ugc: "Paid Content / UGC",
  seeding: "Product Seeding / Sampling",
  event: "Event / Pop-up / Activation Attendance",
  affiliate: "Promo Code / Affiliate",
};

export const YAS_HUBS = [
  "Toronto / GTA",
  "Montreal",
  "Vancouver",
  "New York",
  "Los Angeles",
  "Las Vegas",
  "Dubai",
  "Abu Dhabi",
  "Kuwait",
  "Other",
] as const;
export type YasHub = (typeof YAS_HUBS)[number];

export const YAS_LANGUAGES = ["English", "French", "Arabic", "Spanish", "Other"] as const;

const KIND_BY_SLUG: Record<string, CampaignKind> = {
  "poppi-cranberry-fizz-holiday": "affiliate",
  "sahajan-radiance-ritual": "seeding",
  "bareminerals-original-foundation": "paid_ugc",
  "reitmans-holiday-layers": "event",
  "fuze-iced-tea-flavour-tour": "seeding",
  "naan-kabob-ramadan-iftar": "event",
};

export function kindForSlug(slug: string): CampaignKind | null {
  return KIND_BY_SLUG[slug] ?? null;
}

export function kindLabel(kind: string) {
  return kind in CAMPAIGN_KIND_LABEL ? CAMPAIGN_KIND_LABEL[kind as CampaignKind] : kind;
}

const KIND_BADGE: Record<CampaignKind, string> = {
  paid_ugc: "Paid Content / UGC",
  seeding: "Product Seeding / Sampling",
  event: "Event / Pop-up / Activation",
  affiliate: "Promo Code / Affiliate",
};

export function kindBadge(kind: string) {
  return kind in KIND_BADGE ? KIND_BADGE[kind as CampaignKind] : kindLabel(kind);
}

export function issuesReferralCode(kind: string) {
  return kind === "affiliate";
}

export function isCreatorPostUrl(value: string) {
  try {
    const url = new URL(value);
    if (url.protocol !== "https:") return false;
    const host = url.hostname.toLowerCase().replace(/^www\./, "");
    return host === "instagram.com" || host === "tiktok.com" || host.endsWith(".tiktok.com");
  } catch {
    return false;
  }
}

export function hubFromCity(city: string | null | undefined): YasHub {
  const value = (city ?? "").toLowerCase();
  if (value.includes("toronto") || value.includes("gta")) return "Toronto / GTA";
  if (value.includes("montreal") || value.includes("montréal")) return "Montreal";
  if (value.includes("vancouver")) return "Vancouver";
  if (value.includes("new york") || value.includes("nyc")) return "New York";
  if (value.includes("los angeles") || value.includes(" l.a")) return "Los Angeles";
  if (value.includes("las vegas") || value.includes("vegas")) return "Las Vegas";
  if (value.includes("abu dhabi")) return "Abu Dhabi";
  if (value.includes("dubai")) return "Dubai";
  if (value.includes("kuwait")) return "Kuwait";
  return "Other";
}

const LANGUAGE_CODES: Record<string, (typeof YAS_LANGUAGES)[number]> = {
  en: "English",
  english: "English",
  fr: "French",
  french: "French",
  ar: "Arabic",
  arabic: "Arabic",
  es: "Spanish",
  spanish: "Spanish",
  other: "Other",
};

export function normalizeLanguages(values: string[]) {
  const out: string[] = [];
  for (const raw of values) {
    const key = raw.trim().toLowerCase();
    const label = LANGUAGE_CODES[key] ?? (YAS_LANGUAGES.includes(raw.trim() as (typeof YAS_LANGUAGES)[number]) ? raw.trim() : "");
    if (label && !out.includes(label)) out.push(label);
  }
  return out;
}

export type RecapProof = {
  status: string;
  postUrl: string;
  creator: string;
  views: number | null;
  saves: number | null;
  shares: number | null;
  likes: number | null;
  usageRights: boolean;
};

export function publicDeliverables(proofs: RecapProof[]) {
  return proofs
    .filter((proof) => proof.status === "approved" && isCreatorPostUrl(proof.postUrl))
    .map((proof) => ({
      creator: proof.creator,
      postUrl: proof.postUrl,
      views: proof.views,
      saves: proof.saves,
      shares: proof.shares,
      likes: proof.likes,
      usageRights: proof.usageRights,
    }));
}

export function metricText(value: number | null) {
  return value === null ? "—" : value.toLocaleString();
}
