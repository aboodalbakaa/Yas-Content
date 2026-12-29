import { randomBytes } from "crypto";
import { existsSync } from "fs";
import path from "path";
import { eq, sql } from "drizzle-orm";
import { migrate } from "drizzle-orm/node-postgres/migrator";
import { db } from "@/db";
import { users } from "@/db/schema";
import { influencerCodes } from "@/db/schema/influencers";
import { detachCreatorRecords } from "@/server/services/profiles";
import { resolveAuthSecret } from "@/lib/auth-secret";
import { adminEnvConfigured, ensureFirstAdmin } from "@/server/admin-bootstrap";
import { backfillCreatorProfiles } from "@/server/creator-backfill";
import { seedYasStarterDataIfEmpty } from "@/server/yas-seed";
import { applyYasOperatingDefaults } from "@/server/yas-ops-backfill";

const SECRET_ENV = [
  ["better_auth_secret", "BETTER_AUTH_SECRET"],
  ["webhook_signing_secret", "WEBHOOK_SIGNING_SECRET"],
  ["ip_hash_salt", "IP_HASH_SALT"],
  ["cron_secret", "CRON_SECRET"],
] as const;

async function ensureSecret(name: string, envName: string) {
  const current = process.env[envName]?.trim();
  if (envName === "BETTER_AUTH_SECRET" ? current && current.length >= 32 : current) return;
  const existing = await db.execute(sql`select value from app_runtime_secrets where name = ${name}`);
  const rows = existing.rows as { value: string }[];
  if (rows[0]?.value) {
    process.env[envName] = rows[0].value;
    return;
  }
  const value = randomBytes(32).toString("base64url");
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

let schemaPending: Promise<void> | null = null;
let readyPending: Promise<Awaited<ReturnType<typeof ensureFirstAdmin>>> | null = null;
let readyResult: Awaited<ReturnType<typeof ensureFirstAdmin>> | null = null;
let lastAdminError: string | null = null;

function migrationsFolder() {
  const candidates = [path.join(process.cwd(), "drizzle"), path.join(process.cwd(), "..", "drizzle")];
  return candidates.find((folder) => existsSync(path.join(folder, "meta", "_journal.json"))) ?? null;
}

async function ensureSchema() {
  if (!process.env.DATABASE_URL?.trim() || process.env.NEXT_PHASE === "phase-production-build") return;
  if (!schemaPending) {
    schemaPending = (async () => {
      const folder = migrationsFolder();
      if (folder) {
        try {
          await migrate(db, { migrationsFolder: folder });
        } catch (error) {
          console.error("migrate failed", safeError(error));
        }
      }
      await db.execute(sql`
        create table if not exists app_runtime_secrets (
          name text primary key,
          value text not null
        )
      `);
      for (const [name, envName] of SECRET_ENV) {
        await ensureSecret(name, envName);
      }
    })().catch((error) => {
      schemaPending = null;
      throw error;
    });
  }
  await schemaPending;
}

async function cleanupQaFixtures() {
  await db.delete(influencerCodes).where(eq(influencerCodes.code, "SOPHIELAUR-CRANBE15"));
  const leftovers = await db.select({ id: users.id }).from(users).where(sql`${users.email} like 'qa.creator.%@creator.example'`);
  for (const row of leftovers) {
    await detachCreatorRecords(row.id);
    await db.delete(users).where(eq(users.id, row.id));
  }
}

async function runDatabaseReady() {
  await ensureSchema();
  const result = await ensureFirstAdmin();
  lastAdminError = result.detail;
  await seedYasStarterDataIfEmpty();
  await backfillCreatorProfiles();
  await applyYasOperatingDefaults();
  await cleanupQaFixtures();
  return result;
}

export async function ensureDatabaseReady() {
  if (readyResult) return readyResult;
  if (!readyPending) {
    readyPending = runDatabaseReady()
      .then((result) => {
        readyResult = result;
        return result;
      })
      .catch((error) => {
        readyPending = null;
        throw error;
      });
  }
  return readyPending;
}

export function bootstrap() {
  return ensureDatabaseReady().catch((error) => {
    lastAdminError = safeError(error);
    console.error("bootstrap failed", lastAdminError);
  });
}

export async function databaseStatus() {
  let adminSeedError = lastAdminError;
  try {
    await ensureDatabaseReady();
    adminSeedError = lastAdminError;
  } catch (error) {
    adminSeedError = safeError(error);
    console.error("database status failed", adminSeedError);
  }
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
  if (adminSeeded) adminSeedError = null;
  return {
    schemaReady,
    adminSeeded,
    authReady: (resolveAuthSecret()?.length ?? 0) >= 32,
    adminEnvConfigured: adminEnvConfigured(),
    adminSeedError,
  };
}
