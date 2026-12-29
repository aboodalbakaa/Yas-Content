import { describe, expect, it } from "vitest";
import { fallbackBrief, fallbackContent } from "@/lib/ai/fallback";
import { contentSchema } from "@/lib/ai/schema";

const campaign = {
  id: "11111111-1111-4111-8111-111111111111",
  title: "Glow Serum Launch",
  productName: "Glow Serum",
  productUrl: "https://lumora.example/products/glow-serum",
  brief: "A lightweight serum for a morning routine.",
  keyMessages: ["Show the texture", "Mention the offer", "Keep claims inside the brief"],
  dos: ["Show the bottle"],
  donts: ["No medical claims"],
  customerDiscountPct: 15,
};

describe("AI fallback", () => {
  it("is deterministic and valid", () => {
    const input = { campaignId: campaign.id, platform: "tiktok" as const, format: "short_video" as const, tone: "authentic" as const };
    const creator = { handle: "maya.makes.demo", niches: ["beauty"], code: "MAYAMAKESD-GLOW15" };
    const a = fallbackContent(input, campaign, creator);
    const b = fallbackContent(input, campaign, creator);
    expect(a).toEqual(b);
    expect(contentSchema.parse(a).hashtags).toContain("#ad");
    expect(a.disclosure.toLowerCase()).toContain("ad");
    expect(a.hooks).toHaveLength(5);
    expect(a.captions).toHaveLength(3);
  });

  it("fills a brief without the network", () => {
    const brief = fallbackBrief("Glow Serum", "A light serum.", ["tiktok"]);
    expect(brief.keyMessages.length).toBeGreaterThanOrEqual(3);
  });
});
