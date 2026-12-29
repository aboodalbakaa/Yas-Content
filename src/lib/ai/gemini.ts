import { GoogleGenAI } from "@google/genai";
import { fallbackBrief, fallbackContent } from "./fallback";
import { briefPrompt, contentPrompt, type CampaignFacts, type CreatorFacts } from "./prompts";
import { briefSchema, contentSchema, type BriefDraft, type ContentDraft, type GenerateRequest } from "./schema";

export type AiSource = "gemini" | "fallback";

async function geminiJson(prompt: string): Promise<string> {
  const key = process.env.GOOGLE_API_KEY;
  if (!key) throw new Error("no_key");
  const ai = new GoogleGenAI({ apiKey: key });
  const response = await ai.models.generateContent({
    model: process.env.GEMINI_MODEL || "gemini-2.5-flash",
    contents: prompt,
    config: {
      responseMimeType: "application/json",
      temperature: 0.8,
      abortSignal: AbortSignal.timeout(15_000),
    },
  });
  if (!response.text) throw new Error("empty_model_response");
  return response.text;
}

function parseJson(text: string) {
  const cleaned = text.replace(/```json/g, "").replace(/```/g, "").trim();
  return JSON.parse(cleaned) as unknown;
}

export async function generateContent(
  input: GenerateRequest,
  campaign: CampaignFacts,
  creator: CreatorFacts,
): Promise<{ source: AiSource; model?: string; draft: ContentDraft }> {
  try {
    const text = await geminiJson(contentPrompt(input, campaign, creator));
    const draft = contentSchema.parse(parseJson(text));
    if (!draft.hashtags.some((tag) => tag.toLowerCase() === "#ad")) draft.hashtags.unshift("#ad");
    return { source: "gemini", model: process.env.GEMINI_MODEL || "gemini-2.5-flash", draft: contentSchema.parse(draft) };
  } catch (error) {
    console.warn("AI content fallback:", error instanceof Error ? error.message : "unknown");
    return { source: "fallback", draft: fallbackContent(input, campaign, creator) };
  }
}

export async function refineBrief(productName: string, roughBrief: string, platforms: string[]): Promise<{ source: AiSource; model?: string; draft: BriefDraft }> {
  try {
    const text = await geminiJson(briefPrompt(productName, roughBrief, platforms));
    return {
      source: "gemini",
      model: process.env.GEMINI_MODEL || "gemini-2.5-flash",
      draft: briefSchema.parse(parseJson(text)),
    };
  } catch (error) {
    console.warn("AI brief fallback:", error instanceof Error ? error.message : "unknown");
    return { source: "fallback", draft: fallbackBrief(productName, roughBrief, platforms) };
  }
}
