import { existsSync, readFileSync } from "fs";
import pg from "pg";
import { drizzle } from "drizzle-orm/node-postgres";
import { migrate } from "drizzle-orm/node-postgres/migrator";
import { poolConfig } from "../src/lib/pg-config.ts";

if (!process.env.DATABASE_URL && existsSync(".env.local")) {
  const line = readFileSync(".env.local", "utf8")
    .split("\n")
    .find((row) => row.startsWith("DATABASE_URL="));
  if (line) process.env.DATABASE_URL = line.slice("DATABASE_URL=".length).trim();
}

const url = process.env.DATABASE_URL?.trim() ?? "";
if (!url) {
  console.log("migrate: DATABASE_URL is unset, skipping");
  process.exit(0);
}

const pool = new pg.Pool({
  ...poolConfig(process.env.DATABASE_URL_UNPOOLED?.trim() || url),
  max: 1,
});
const database = drizzle({ client: pool });
await migrate(database, { migrationsFolder: "./drizzle" });
await pool.end();
console.log("migrate: applied");
