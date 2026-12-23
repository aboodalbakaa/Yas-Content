import { describe, expect, it } from "vitest";
import { buildInfluencerCode, normalizeCode } from "@/lib/codes";

describe("codes", () => {
  it("builds the illustrative code", () => {
    expect(buildInfluencerCode("maya", "Glow Serum", 15)).toBe("MAYA-GLOW15");
    expect(buildInfluencerCode("maya", "Glow Serum", 15, 2)).toBe("MAYA-GLOW15-2");
  });

  it("strips a long handle", () => {
    expect(buildInfluencerCode("maya.makes.demo", "Glow Serum", 15)).toBe("MAYAMAKESD-GLOW15");
  });

  it("normalises incoming codes", () => {
    expect(normalizeCode(" maya-glow15 ")).toBe("MAYA-GLOW15");
  });
});
