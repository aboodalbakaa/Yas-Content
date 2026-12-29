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
const memoryHits = new Map<string, number[]>();

function windowMs(window: Window) {
  const [count, unit] = window.split(" ");
  const size = Number(count);
  if (unit === "s") return size * 1000;
  if (unit === "h") return size * 60 * 60 * 1000;
  return size * 60 * 1000;
}

function limitInMemory(key: string, limit: number, window: Window) {
  const now = Date.now();
  const span = windowMs(window);
  const bucket = `${limit}:${window}:${key}`;
  const recent = (memoryHits.get(bucket) ?? []).filter((at) => now - at < span);
  if (recent.length >= limit) {
    memoryHits.set(bucket, recent);
    throw new ApiError(429, "rate_limited", "Too many requests");
  }
  recent.push(now);
  memoryHits.set(bucket, recent);
  if (memoryHits.size > 5000) {
    const oldest = memoryHits.keys().next().value;
    if (oldest) memoryHits.delete(oldest);
  }
}

export async function rateLimit(key: string, limit: number, window: Window) {
  const client = getRedis();
  if (!client) {
    limitInMemory(key, limit, window);
    return;
  }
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
  try {
    const result = await limiter.limit(key);
    if (!result.success) throw new ApiError(429, "rate_limited", "Too many requests");
  } catch (error) {
    if (error instanceof ApiError) throw error;
    limitInMemory(key, limit, window);
  }
}
