import { Ratelimit } from "@upstash/ratelimit";
import { Redis } from "@upstash/redis";
import { ApiError } from "@/lib/errors";

type Window = `${number} ${"s" | "m" | "h"}`;

let redis: Redis | null | undefined;

function getRedis() {
  if (redis !== undefined) return redis;
  const url = process.env.UPSTASH_REDIS_REST_URL;
  const token = process.env.UPSTASH_REDIS_REST_TOKEN;
  redis = url && token ? new Redis({ url, token }) : null;
  return redis;
}

const limiters = new Map<string, Ratelimit>();

export async function rateLimit(key: string, limit: number, window: Window) {
  const client = getRedis();
  if (!client) return;
  const cacheKey = `${limit}:${window}`;
  let limiter = limiters.get(cacheKey);
  if (!limiter) {
    limiter = new Ratelimit({
      redis: client,
      limiter: Ratelimit.slidingWindow(limit, window),
      prefix: "yas",
      analytics: false,
    });
    limiters.set(cacheKey, limiter);
  }
  const result = await limiter.limit(key);
  if (!result.success) {
    throw new ApiError(429, "rate_limited", "Too many requests");
  }
}
