export type Rates = { yasRateBps: number; splitBps: number };
export type Split = { brand: bigint; influencer: bigint; yas: bigint };

/** Round-half-up on non-negative integer minor units. */
const R = (x: bigint, bps: number) => (x * BigInt(bps) + 5000n) / 10000n;

export function splitForNet(net: bigint, { yasRateBps, splitBps }: Rates): Split {
  if (net < 0n) throw new RangeError("net must be >= 0");
  if (yasRateBps < 0 || yasRateBps > 10000 || splitBps < 0 || splitBps > 10000) {
    throw new RangeError("rates must be between 0 and 10000 basis points");
  }
  const brand = R(net, yasRateBps);
  const influencer = R(brand, splitBps);
  return { brand, influencer, yas: brand - influencer };
}

export function deltaForChange(prevNet: bigint, nextNet: bigint, rates: Rates): Split {
  const a = splitForNet(prevNet, rates);
  const b = splitForNet(nextNet, rates);
  return {
    brand: b.brand - a.brand,
    influencer: b.influencer - a.influencer,
    yas: b.yas - a.yas,
  };
}

export function splitToNumber(split: Split) {
  return {
    brand: Number(split.brand),
    influencer: Number(split.influencer),
    yas: Number(split.yas),
  };
}
