import { drizzle } from "drizzle-orm/node-postgres";
import { Pool } from "pg";
import { poolConfig } from "@/lib/pg-config";
import * as schema from "./schema";

const globalForDb = globalThis as unknown as { yasPool?: Pool };

const pool =
  globalForDb.yasPool ??
  new Pool({
    ...poolConfig(process.env.DATABASE_URL),
    max: 5,
  });

if (process.env.NODE_ENV !== "production") globalForDb.yasPool = pool;

export const db = drizzle({ client: pool, schema });
export type DB = typeof db;
export type Tx = Parameters<Parameters<DB["transaction"]>[0]>[0];
export { pool };
