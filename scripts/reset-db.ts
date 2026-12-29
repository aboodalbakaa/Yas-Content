import { execSync } from "child_process";
import { Pool } from "pg";
import { seed } from "./seed";

async function main() {
  const url = process.env.DATABASE_URL;
  if (!url) throw new Error("DATABASE_URL is required");
  const host = new URL(url).hostname;
  const local = ["localhost", "127.0.0.1", "::1"].includes(host);
  if (!local && !process.argv.includes("--force")) {
    throw new Error("Refusing to reset a non-local database. Pass --force to override.");
  }
  const pool = new Pool({ connectionString: url });
  await pool.query(`
    drop schema if exists drizzle cascade;
    drop schema if exists public cascade;
    create schema public;
    grant all on schema public to public;
  `);
  await pool.end();
  execSync("node --env-file=.env.local ./node_modules/drizzle-kit/bin.cjs migrate", { stdio: "inherit" });
  await seed();
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});
