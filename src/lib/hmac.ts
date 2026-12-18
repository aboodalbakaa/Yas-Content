import { createHmac, timingSafeEqual } from "crypto";

export function brandWebhookSecret(rootSecret: string, brandId: string, version: number): string {
  return createHmac("sha256", rootSecret).update(`brand:${brandId}:v${version}`).digest("hex");
}

export function signWebhook(secret: string, timestamp: string, rawBody: string): string {
  const hex = createHmac("sha256", secret).update(`${timestamp}.${rawBody}`).digest("hex");
  return `sha256=${hex}`;
}

export function safeEqual(a: string, b: string): boolean {
  const left = Buffer.from(a);
  const right = Buffer.from(b);
  if (left.length !== right.length) return false;
  return timingSafeEqual(left, right);
}

export function hashIp(salt: string, ip: string): string {
  return createHmac("sha256", salt).update(ip).digest("hex");
}
