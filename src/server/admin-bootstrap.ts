import { randomUUID } from "crypto";
import { hashPassword } from "better-auth/crypto";
import { eq } from "drizzle-orm";
import { db } from "@/db";
import { accounts, users } from "@/db/schema";

export function adminCredentials(env: Record<string, string | undefined> = process.env) {
  const email = env.ADMIN_EMAIL?.trim().toLowerCase() ?? "";
  const password = env.ADMIN_PASSWORD ?? "";
  if (!email.includes("@") || email.includes(" ") || password.length < 10) return null;
  return { email, password };
}

function postgresCode(error: unknown) {
  const current = error as { code?: string; cause?: { code?: string } };
  return current.code ?? current.cause?.code;
}

export async function ensureFirstAdmin(env: Record<string, string | undefined> = process.env) {
  const creds = adminCredentials(env);
  if (!creds) return { created: false as const, reason: "missing" as const };
  try {
    const existing = await db.select({ id: users.id }).from(users).where(eq(users.email, creds.email)).limit(1);
    if (existing[0]) return { created: false as const, reason: "exists" as const };
    const id = randomUUID();
    await db.insert(users).values({
      id,
      name: "YAS Admin",
      email: creds.email,
      emailVerified: true,
      role: "admin",
    });
    await db.insert(accounts).values({
      id: `acc_${id}`,
      accountId: id,
      providerId: "credential",
      userId: id,
      password: await hashPassword(creds.password),
    });
    return { created: true as const, reason: "created" as const };
  } catch (error) {
    if (postgresCode(error) === "23505") return { created: false as const, reason: "exists" as const };
    throw error;
  }
}
