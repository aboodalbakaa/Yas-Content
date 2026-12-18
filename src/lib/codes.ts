const CODE_RE = /^[A-Z0-9-]{4,32}$/;

export function normalizeCode(value: string): string {
  return value.trim().toUpperCase().replace(/\s+/g, "");
}

export function isValidCode(code: string): boolean {
  return CODE_RE.test(code);
}

export function handlePrefix(handle: string): string {
  const cleaned = handle.toUpperCase().replace(/[^A-Z0-9]/g, "");
  return cleaned.slice(0, 10) || "CREATOR";
}

export function campaignToken(productName: string): string {
  const first = productName.trim().split(/\s+/)[0] ?? "CAMP";
  const cleaned = first.toUpperCase().replace(/[^A-Z0-9]/g, "");
  return cleaned.slice(0, 6) || "CAMP";
}

export function buildInfluencerCode(
  handle: string,
  productName: string,
  customerDiscountPct: number,
  attempt = 1,
): string {
  const base = `${handlePrefix(handle)}-${campaignToken(productName)}${customerDiscountPct}`;
  const code = attempt <= 1 ? base : `${base}-${attempt}`;
  if (code.length > 32) {
    const room = 32 - (attempt <= 1 ? 0 : `-${attempt}`.length);
    return `${base.slice(0, Math.max(4, room))}${attempt <= 1 ? "" : `-${attempt}`}`;
  }
  if (code.length < 4) return `${code}CODE`.slice(0, 8);
  return code;
}
