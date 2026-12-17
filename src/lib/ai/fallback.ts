import { formatNotes, platformProfiles } from "./platforms";
import type { CampaignFacts, CreatorFacts } from "./prompts";
import { briefSchema, contentSchema, type BriefDraft, type ContentDraft, type GenerateRequest } from "./schema";

function hash(input: string) {
  let h = 2166136261;
  for (let i = 0; i < input.length; i += 1) {
    h ^= input.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}

function pick<T>(items: T[], seed: number, offset: number): T {
  return items[(seed + offset) % items.length]!;
}

export function fallbackContent(
  input: GenerateRequest,
  campaign: CampaignFacts,
  creator: CreatorFacts,
): ContentDraft {
  const seed = hash(`${campaign.id}:${input.platform}:${input.format}:${input.tone ?? "authentic"}:${input.language ?? "en"}`);
  const profile = platformProfiles[input.platform];
  const tone = input.tone ?? "authentic";
  const codeLine = creator.code
    ? `Use code ${creator.code} for ${campaign.customerDiscountPct}% off.`
    : `The code is being activated — the tracking link still counts.`;
  const openers = [
    `Stop scrolling if you care about ${campaign.productName}.`,
    `I tested ${campaign.productName} so you do not have to guess.`,
    `This is the ${tone} version of my ${campaign.productName} routine.`,
    `Three things I wish I knew before ${campaign.productName}.`,
    `A ${profile.label} honest take on ${campaign.productName}.`,
  ];
  const hooks = [0, 1, 2, 3, 4].map((i) => pick(openers, seed, i));
  const beats = [
    { label: "Hook", seconds: 2, line: hooks[0]!, visual: `Close-up of ${campaign.productName}, ${profile.aspect}` },
    { label: "Proof", seconds: 8, line: campaign.keyMessages[0] ?? campaign.brief.slice(0, 120), visual: "Show the product in real use" },
    { label: "Detail", seconds: 8, line: campaign.keyMessages[1] ?? "Keep the claim inside the brief.", visual: "Texture, unbox, or demo shot" },
    { label: "Offer", seconds: 6, line: codeLine, visual: "On-screen code and product URL" },
  ];
  const captions = [0, 1, 2].map((i) => {
    const text = `${pick(hooks, seed, i)} ${codeLine} ${campaign.keyMessages[i % Math.max(campaign.keyMessages.length, 1)] ?? ""}`.trim();
    return text.slice(0, profile.captionLimit);
  });
  const hashtags = ["#ad", "#YASMarketing", `#${campaign.productName.replace(/[^A-Za-z0-9]/g, "")}`, "#creator", "#paidpartnership"].slice(0, 5);
  const draft: ContentDraft = {
    hooks,
    script: { beats, cta: `${codeLine} Link in bio. ${formatNotes[input.format]}.` },
    captions,
    hashtags,
    postIdeas: [
      `Day-in-the-life featuring ${campaign.productName}`,
      `Myth vs fact using only the brief`,
      `Get-ready sequence with the code on screen`,
    ],
    disclosure: "Label this as paid partnership and include #ad. Do not invent results.",
  };
  return contentSchema.parse(draft);
}

export function fallbackBrief(productName: string, roughBrief: string, platforms: string[]): BriefDraft {
  const trimmed = roughBrief.trim().replace(/\s+/g, " ");
  return briefSchema.parse({
    brief: `${productName} for ${platforms.join(", ")}. ${trimmed} Creators should show the product in real use, state the offer clearly, and keep every claim inside this note.`,
    keyMessages: [
      `${productName} is the product. Describe only what the note says.`,
      "Show the offer and the creator code once it is active.",
      "Invite a save or share without promising results.",
    ],
    dos: ["Show the product clearly", "Use #ad and the paid-partnership label", "Read the code on screen"],
    donts: ["No medical or income claims", "No competitor attacks", "No invented reviews"],
  });
}
