const ZERO_DECIMAL = new Set(["JPY", "KRW", "VND", "CLP"]);
const THREE_DECIMAL = new Set(["KWD", "BHD", "OMR", "JOD", "TND"]);

export function minorUnitDigits(currency: string): number {
  const code = currency.trim().toUpperCase();
  try {
    const digits = new Intl.NumberFormat("en", {
      style: "currency",
      currency: code,
    }).resolvedOptions().maximumFractionDigits;
    if (typeof digits === "number") return digits;
  } catch {
    if (ZERO_DECIMAL.has(code)) return 0;
    if (THREE_DECIMAL.has(code)) return 3;
  }
  return 2;
}

export function parseMoney(amount: string, currency: string): number {
  const raw = amount.trim();
  if (!/^\d+(\.\d+)?$/.test(raw)) {
    throw new Error(`Invalid amount "${amount}"`);
  }
  const digits = minorUnitDigits(currency);
  const [whole, frac = ""] = raw.split(".");
  if (frac.length > digits) {
    throw new Error(`Too many decimal places for ${currency.toUpperCase()}: "${amount}"`);
  }
  const padded = frac.padEnd(digits, "0");
  const minor = BigInt(whole) * 10n ** BigInt(digits) + (padded ? BigInt(padded) : 0n);
  if (minor > BigInt(Number.MAX_SAFE_INTEGER)) throw new Error("Amount is too large");
  return Number(minor);
}

export function formatMoney(minor: number, currency: string): string {
  const digits = minorUnitDigits(currency);
  const value = minor / 10 ** digits;
  return new Intl.NumberFormat("en", {
    style: "currency",
    currency: currency.toUpperCase(),
    minimumFractionDigits: digits,
    maximumFractionDigits: digits,
  }).format(value);
}

export function bpsToPercent(bps: number): string {
  return `${(bps / 100).toFixed(2).replace(/\.00$/, "")}%`;
}
