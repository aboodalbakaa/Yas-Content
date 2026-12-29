import { randomUUID } from "crypto";
import { hashPassword } from "better-auth/crypto";
import { and, eq } from "drizzle-orm";
import { db } from "@/db";
import { accounts, users } from "@/db/schema";

function clean(value?: string) {
  return (value ?? "").trim().replace(/^["']|["']$/g, "");
}

export function adminEnvConfigured(env: Record<string, string | undefined> = process.env) {
  return clean(env.ADMIN_EMAIL).length > 0 && clean(env.ADMIN_PASSWORD).length > 0;
}

export function reservedAdminEmail(env: Record<string, string | undefined> = process.env) {
  const email = clean(env.ADMIN_EMAIL).toLowerCase();
  return email.includes("@") && !email.includes(" ") ? email : null;
}

export function isReservedAdminEmail(email: string, env: Record<string, string | undefined> = process.env) {
  const reserved = reservedAdminEmail(env);
  return Boolean(reserved && email.trim().toLowerCase() === reserved);
}

export function adminCredentials(env: Record<string, string | undefined> = process.env) {
  const email = clean(env.ADMIN_EMAIL).toLowerCase();
  const password = clean(env.ADMIN_PASSWORD);
  if (!email.includes("@") || email.includes(" ") || password.length < 10) return null;
  return { email, password };
}

export function adminEnvProblem(env: Record<string, string | undefined> = process.env) {
  const email = clean(env.ADMIN_EMAIL);
  const password = clean(env.ADMIN_PASSWORD);
  if (!email) return "admin_email_missing";
  if (!email.includes("@") || email.includes(" ")) return "admin_email_invalid";
  if (!password) return "admin_password_missing";
  if (password.length < 10) return "admin_password_too_short";
  return null;
}

function postgresCode(error: unknown) {
  const current = error as { code?: string; cause?: { code?: string } };
  return current.code ?? current.cause?.code;
}

async function writeCredential(userId: string, password: string) {
  const passwordHash = await hashPassword(password);
  const existing = await db
    .select({ id: accounts.id })
    .from(accounts)
    .where(and(eq(accounts.userId, userId), eq(accounts.providerId, "credential")))
    .limit(1);
  if (!existing[0]) {
    await db.insert(accounts).values({
      id: `acc_${userId}`,
      accountId: userId,
      providerId: "credential",
      userId,
      password: passwordHash,
    });
    return;
  }
  await db.update(accounts).set({ password: passwordHash, accountId: userId, updatedAt: new Date() }).where(eq(accounts.id, existing[0].id));
}

export async function ensureFirstAdmin(env: Record<string, string | undefined> = process.env) {
  const problem = adminEnvProblem(env);
  if (problem) return { created: false as const, reason: "missing" as const, detail: problem };
  const creds = adminCredentials(env);
  if (!creds) return { created: false as const, reason: "missing" as const, detail: "admin_env_invalid" };
  try {
    const existing = await db.select({ id: users.id, role: users.role }).from(users).where(eq(users.email, creds.email)).limit(1);
    if (!existing[0]) {
      const id = randomUUID();
      await db.insert(users).values({
        id,
        name: "YAS Admin",
        email: creds.email,
        emailVerified: true,
        role: "admin",
      });
      await writeCredential(id, creds.password);
      return { created: true as const, reason: "created" as const, detail: null };
    }
    if (existing[0].role !== "admin") {
      return { created: false as const, reason: "error" as const, detail: "admin_email_taken" };
    }
    const credential = await db
      .select({ id: accounts.id })
      .from(accounts)
      .where(and(eq(accounts.userId, existing[0].id), eq(accounts.providerId, "credential")))
      .limit(1);
    if (!credential[0]) await writeCredential(existing[0].id, creds.password);
    return { created: false as const, reason: "exists" as const, detail: null };
  } catch (error) {
    if (postgresCode(error) === "23505") {
      const again = await db.select({ id: users.id }).from(users).where(eq(users.email, creds.email)).limit(1);
      if (again[0]) {
        const row = await db.select({ id: users.id, role: users.role }).from(users).where(eq(users.id, again[0].id)).limit(1);
        if (row[0]?.role !== "admin") {
          return { created: false as const, reason: "error" as const, detail: "admin_email_taken" };
        }
        return { created: false as const, reason: "exists" as const, detail: null };
      }
    }
    const message = error instanceof Error ? error.message : "admin_create_failed";
    return {
      created: false as const,
      reason: "error" as const,
      detail: message.replace(/postgres(?:ql)?:\/\/\S+/gi, "postgres://redacted").replace(/[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}/gi, "[email]").slice(0, 180),
    };
  }
}
