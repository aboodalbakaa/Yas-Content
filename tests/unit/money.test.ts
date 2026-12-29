import { describe, expect, it } from "vitest";
import { formatMoney, minorUnitDigits, parseMoney } from "@/lib/money";

describe("money", () => {
  it("parses USD, JPY, and KWD", () => {
    expect(minorUnitDigits("USD")).toBe(2);
    expect(parseMoney("199.99", "USD")).toBe(19999);
    expect(parseMoney("10", "JPY")).toBe(10);
    expect(parseMoney("1.500", "KWD")).toBe(1500);
    expect(parseMoney("1.5", "KWD")).toBe(1500);
  });

  it("rejects extra USD decimals", () => {
    expect(() => parseMoney("1.234", "USD")).toThrow(/decimal/i);
  });

  it("formats minor units", () => {
    expect(formatMoney(3000, "USD")).toContain("30.00");
  });
});
