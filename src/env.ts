import { z } from "zod";

const schema = z.object({
  DATABASE_URL: z.string().min(1),
  BETTER_AUTH_SECRET: z.string().min(32),
  BETTER_AUTH_URL: z.string().url(),
  NEXT_PUBLIC_APP_URL: z.string().url(),
  WEBHOOK_SIGNING_SECRET: z.string().min(16),
  IP_HASH_SALT: z.string().min(8),
  CRON_SECRET: z.string().min(8).optional(),
  GOOGLE_API_KEY: z.string().optional(),
  GEMINI_MODEL: z.string().optional(),
  UPSTASH_REDIS_REST_URL: z.string().optional(),
  UPSTASH_REDIS_REST_TOKEN: z.string().optional(),
  DEMO_ADMIN_PASSWORD: z.string().min(10).optional(),
  DEMO_INFLUENCER_PASSWORD: z.string().min(10).optional(),
  ALLOW_DEMO_SEED: z.string().optional(),
  NEXT_PUBLIC_DEMO_MODE: z.string().optional(),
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
