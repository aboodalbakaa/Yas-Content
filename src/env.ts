import { z } from "zod";

export function blankToUndefined(value: unknown) {
  if (typeof value === "string" && value.trim() === "") return undefined;
  return value;
}

const optionalText = z.preprocess(blankToUndefined, z.string().optional());
const optionalMin = (min: number) => z.preprocess(blankToUndefined, z.string().min(min).optional());

const schema = z.object({
  DATABASE_URL: z.string().min(1),
  BETTER_AUTH_SECRET: z.string().min(32),
  BETTER_AUTH_URL: z.preprocess(blankToUndefined, z.string().url().optional()),
  NEXT_PUBLIC_APP_URL: z.preprocess(blankToUndefined, z.string().url().optional()),
  WEBHOOK_SIGNING_SECRET: z.string().min(16),
  IP_HASH_SALT: z.string().min(8),
  CRON_SECRET: optionalMin(8),
  GOOGLE_API_KEY: optionalText,
  GEMINI_MODEL: optionalText,
  UPSTASH_REDIS_REST_URL: optionalText,
  UPSTASH_REDIS_REST_TOKEN: optionalText,
  DEMO_ADMIN_PASSWORD: optionalMin(10),
  DEMO_INFLUENCER_PASSWORD: optionalMin(10),
  ADMIN_EMAIL: optionalText,
  ADMIN_PASSWORD: optionalMin(10),
  NEXT_PUBLIC_DEMO_MODE: optionalText,
});

export type Env = z.infer<typeof schema>;

let cached: Env | null = null;

export function getEnv(): Env {
  if (!cached) {
    const parsed = schema.safeParse(process.env);
    if (!parsed.success) {
      const issues = parsed.error.issues.map((issue) => issue.path.join(".")).join(", ");
      throw new Error(`Invalid environment: ${issues}`);
    }
    cached = parsed.data;
  }
  return cached;
}

export function resetEnvCache() {
  cached = null;
}
