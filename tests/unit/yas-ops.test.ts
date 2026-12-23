import { describe, expect, it } from "vitest";
import {
  hubFromCity,
  isCreatorPostUrl,
  issuesReferralCode,
  kindForSlug,
  kindLabel,
  normalizeLanguages,
  publicDeliverables,
} from "@/lib/yas-ops";

describe("YAS campaign types", () => {
  it("maps the seeded brands onto the four real modes", () => {
    expect(kindForSlug("poppi-cranberry-fizz-holiday")).toBe("affiliate");
    expect(kindForSlug("sahajan-radiance-ritual")).toBe("seeding");
    expect(kindForSlug("bareminerals-original-foundation")).toBe("paid_ugc");
    expect(kindForSlug("reitmans-holiday-layers")).toBe("event");
    expect(kindLabel("event")).toBe("Event / Pop-up / Activation Attendance");
    expect(issuesReferralCode("affiliate")).toBe(true);
    expect(issuesReferralCode("seeding")).toBe(false);
    expect(issuesReferralCode("paid_ugc")).toBe(false);
    expect(issuesReferralCode("event")).toBe(false);
  });
});

describe("deliverable proof", () => {
  it("accepts only https Instagram and TikTok posts", () => {
    expect(isCreatorPostUrl("https://www.instagram.com/p/abc")).toBe(true);
    expect(isCreatorPostUrl("https://www.tiktok.com/@maya/video/1")).toBe(true);
    expect(isCreatorPostUrl("http://www.instagram.com/p/abc")).toBe(false);
    expect(isCreatorPostUrl("javascript:alert(1)")).toBe(false);
    expect(isCreatorPostUrl("https://example.com/post")).toBe(false);
  });
});

describe("client recap", () => {
  it("shows only approved posts and leaves missing metrics blank", () => {
    const rows = publicDeliverables([
      { status: "submitted", postUrl: "https://www.instagram.com/p/draft", creator: "Maya", views: 10, saves: 1, shares: 1, likes: 1, usageRights: true },
      { status: "approved", postUrl: "javascript:alert(1)", creator: "Liam", views: 10, saves: null, shares: null, likes: null, usageRights: false },
      { status: "approved", postUrl: "https://www.tiktok.com/@aisha/video/9", creator: "Aisha", views: 1200, saves: null, shares: 4, likes: 80, usageRights: true },
    ]);
    expect(rows).toHaveLength(1);
    expect(rows[0]?.creator).toBe("Aisha");
    expect(rows[0]?.saves).toBeNull();
    expect(rows[0]?.usageRights).toBe(true);
  });
});

describe("hubs and languages", () => {
  it("reads YAS cities and language codes", () => {
    expect(hubFromCity("Toronto, ON")).toBe("Toronto / GTA");
    expect(hubFromCity("Montreal, QC")).toBe("Montreal");
    expect(hubFromCity("Dubai")).toBe("Dubai");
    expect(normalizeLanguages(["en", "fr", "English"])).toEqual(["English", "French"]);
  });
});
