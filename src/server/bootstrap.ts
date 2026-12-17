import { randomBytes } from "crypto";
import { sql } from "drizzle-orm";
import { migrate } from "drizzle-orm/node-postgres/migrator";
import { db } from "@/db";
import { users } from "@/db/schema";
import { seed } from "../../scripts/seed";

const SECRET_ENV = [
  ["better_auth_secret", "BETTER_AUTH_SECRET"],
  ["webhook_signing_secret", "WEBHOOK_SIGNING_SECRET"],
  ["ip_hash_salt", "IP_HASH_SALT"],
  ["demo_admin_password", "DEMO_ADMIN_PASSWORD"],
  ["demo_influencer_password", "DEMO_INFLUENCER_PASSWORD"],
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
  const value = randomBytes(32).toString("base64url");
  await db.execute(sql`
    insert into app_runtime_secrets (name, value)
    values (${name}, ${value})
    on conflict (name) do nothing
  `);
  const stored = await db.execute(sql`select value from app_runtime_secrets where name = ${name}`);
  process.env[envName] = (stored.rows as { value: string }[])[0]?.value ?? value;
}

export async function bootstrap() {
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
  const existing = await db.select({ id: users.id }).from(users).limit(1);
  if (existing.length === 0) {
    await seed({ bootstrapEmpty: true });
  }
}
