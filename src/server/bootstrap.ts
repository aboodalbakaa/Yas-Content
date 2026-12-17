import { randomBytes } from "crypto";
import { sql } from "drizzle-orm";
import { migrate } from "drizzle-orm/node-postgres/migrator";
import { db } from "@/db";
import { resolveAuthSecret } from "@/lib/auth-secret";
import { ensureFirstAdmin } from "@/server/admin-bootstrap";

const SECRET_ENV = [
  ["better_auth_secret", "BETTER_AUTH_SECRET"],
  ["webhook_signing_secret", "WEBHOOK_SIGNING_SECRET"],
  ["ip_hash_salt", "IP_HASH_SALT"],
  ["cron_secret", "CRON_SECRET"],
] as const;

async function ensureSecret(name: string, envName: string) {
  if (process.env[envName]?.trim()) return;
  const existing = await db.execute(sql`select value from app_runtime_secrets where name = ${name}`);
  const rows = existing.rows as { value: string }[];
  if (rows[0]?.value) {
    process.env[envName] = rows[0].value;
    return;
  }
  const value = envName === "BETTER_AUTH_SECRET" ? resolveAuthSecret() : randomBytes(32).toString("base64url");
  await db.execute(sql`
    insert into app_runtime_secrets (name, value)
    values (${name}, ${value})
    on conflict (name) do nothing
  `);
  const stored = await db.execute(sql`select value from app_runtime_secrets where name = ${name}`);
  process.env[envName] = (stored.rows as { value: string }[])[0]?.value ?? value;
}

function safeError(error: unknown) {
  const message = error instanceof Error ? error.message : "bootstrap failed";
  return message.replace(/postgres(?:ql)?:\/\/\S+/gi, "postgres://redacted");
}

let pending: Promise<void> | null = null;

async function runBootstrap() {
  if (!process.env.DATABASE_URL?.trim()) return;
  if (process.env.NEXT_PHASE === "phase-production-build") return;
  await migrate(db, { migrationsFolder: "./drizzle" });
  await db.execute(sql`
    create table if not exists app_runtime_secrets (
      name text primary key,
      value text not null
    )
  `);
  for (const [name, envName] of SECRET_ENV) {
    await ensureSecret(name, envName);
  }
  await ensureFirstAdmin();
}

export function bootstrap() {
  if (!pending) {
    pending = runBootstrap().catch((error) => {
      pending = null;
      console.error("bootstrap failed", safeError(error));
    });
  }
  return pending;
}

export async function databaseStatus() {
  await bootstrap();
  let schemaReady = false;
  let adminSeeded = false;
  try {
    const tables = await db.execute(sql`select to_regclass('public.users') as name`);
    schemaReady = Boolean((tables.rows[0] as { name: string | null } | undefined)?.name);
    if (schemaReady) {
      const admins = await db.execute(sql`select 1 as ok from users where role = 'admin' limit 1`);
      adminSeeded = admins.rows.length > 0;
    }
  } catch (error) {
    console.error("database status failed", safeError(error));
  }
  return {
    schemaReady,
    adminSeeded,
    authReady: resolveAuthSecret().length >= 32,
  };
}
