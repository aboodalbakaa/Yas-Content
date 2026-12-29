import { describe, expect, it } from "vitest";
import { deltaForChange, splitForNet } from "@/lib/commission";

const glow = { yasRateBps: 1500, splitBps: 4000 };

describe("commission waterfall", () => {
  it("matches the Glow Serum sale", () => {
    expect(splitForNet(19999n, glow)).toEqual({ brand: 3000n, influencer: 1200n, yas: 1800n });
  });

  it("matches the partial and final refunds", () => {
    expect(deltaForChange(19999n, 9999n, glow)).toEqual({ brand: -1500n, influencer: -600n, yas: -900n });
    expect(deltaForChange(9999n, 0n, glow)).toEqual({ brand: -1500n, influencer: -600n, yas: -900n });
  });

  it("matches the rounding case", () => {
    const split = splitForNet(33333n, { yasRateBps: 1250, splitBps: 3333 });
    expect(split).toEqual({ brand: 4167n, influencer: 1389n, yas: 2778n });
    expect(split.influencer + split.yas).toBe(split.brand);
  });

  it("keeps the full YAS amount on a house sale", () => {
    expect(splitForNet(10000n, { yasRateBps: 1500, splitBps: 0 })).toEqual({
      brand: 1500n,
      influencer: 0n,
      yas: 1500n,
    });
  });

  it("handles zero rates and a full influencer split", () => {
    expect(splitForNet(5000n, { yasRateBps: 0, splitBps: 0 }).brand).toBe(0n);
    const full = splitForNet(5000n, { yasRateBps: 10000, splitBps: 10000 });
    expect(full.influencer).toBe(full.brand);
    expect(full.yas).toBe(0n);
  });

  it("handles a very large net", () => {
    const split = splitForNet(10_000_000_000_000n, glow);
    expect(split.influencer + split.yas).toBe(split.brand);
  });

  it("rejects a negative net", () => {
    expect(() => splitForNet(-1n, glow)).toThrow(RangeError);
  });

  it("keeps I + Y = C across random inputs", () => {
    let seed = 20261217;
    const next = () => {
      seed = (seed * 1664525 + 1013904223) >>> 0;
      return seed;
    };
    for (let i = 0; i < 10000; i += 1) {
      const net = BigInt(next() % 5_000_000);
      const rates = { yasRateBps: next() % 10001, splitBps: next() % 10001 };
      const split = splitForNet(net, rates);
      expect(split.influencer + split.yas).toBe(split.brand);
    }
  });

  it("nets a full refund through random partials to zero", () => {
    let seed = 99;
    const next = () => {
      seed = (seed * 1103515245 + 12345) >>> 0;
      return seed;
    };
    const original = 250_000n;
    const rates = { yasRateBps: 1750, splitBps: 4200 };
    const base = splitForNet(original, rates);
    let prev = original;
    let brand = 0n;
    let influencer = 0n;
    let yas = 0n;
    while (prev > 0n) {
      const bite = BigInt((next() % 9000) + 1);
      const nextNet = bite >= prev ? 0n : prev - bite;
      const delta = deltaForChange(prev, nextNet, rates);
      brand += delta.brand;
      influencer += delta.influencer;
      yas += delta.yas;
      prev = nextNet;
    }
    expect(base.brand + brand).toBe(0n);
    expect(base.influencer + influencer).toBe(0n);
    expect(base.yas + yas).toBe(0n);
  });
});
