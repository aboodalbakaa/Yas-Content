import { formatNotes, platformProfiles } from "./platforms";
import type { GenerateRequest } from "./schema";

export type CampaignFacts = {
  id: string;
  title: string;
  productName: string;
  productUrl: string;
  brief: string;
  keyMessages: string[];
  dos: string[];
  donts: string[];
  customerDiscountPct: number;
};

export type CreatorFacts = {
  handle: string;
  niches: string[];
  code: string | null;
};

export function contentPrompt(input: GenerateRequest, campaign: CampaignFacts, creator: CreatorFacts) {
  const profile = platformProfiles[input.platform];
  return `You write paid creator content for YAS Marketing campaigns.
Rules: use only facts from the brief. No medical, income, or guaranteed-result claims. Always include an ad disclosure and the hashtag #ad. Mention the discount code only if one is provided.

Campaign: ${campaign.title}
Product: ${campaign.productName}
URL: ${campaign.productUrl}
Brief: ${campaign.brief}
Key messages: ${campaign.keyMessages.join("; ")}
Do: ${campaign.dos.join("; ")}
Don't: ${campaign.donts.join("; ")}
Customer discount: ${campaign.customerDiscountPct}%
Creator handle: @${creator.handle}
Niches: ${creator.niches.join(", ") || "general"}
Code: ${creator.code ?? "none yet"}
Platform: ${profile.label} (${profile.aspect}, hook in ${profile.hookWindow}, caption around ${profile.captionLimit} characters, ${profile.style})
Format: ${formatNotes[input.format]}
Tone: ${input.tone ?? "authentic"}
Language: ${input.language ?? "en"}
Notes: ${input.notes ?? "none"}

Return JSON with hooks (5), script.beats (label, optional seconds, line, visual), script.cta, captions (3), hashtags (max 10, include #ad), postIdeas (3), disclosure.`;
}

export function briefPrompt(productName: string, roughBrief: string, platforms: string[]) {
  return `Turn this rough product note into a creator brief for YAS Marketing.
Product: ${productName}
Platforms: ${platforms.join(", ")}
Rough brief: ${roughBrief}
Rules: no false claims. Return JSON with brief, keyMessages (3-5), dos, donts.`;
}
