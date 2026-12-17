import { createHmac } from "crypto";

export function resolveAuthSecret(env: Record<string, string | undefined> = process.env) {
  const explicit = env.BETTER_AUTH_SECRET?.trim();
  if (explicit && explicit.length >= 32) return explicit;
  return createHmac("sha256", "yas-content-auth-v1")
    .update(`${env.DATABASE_URL ?? ""}\n${env.ADMIN_PASSWORD ?? ""}`)
    .digest("base64url");
}
