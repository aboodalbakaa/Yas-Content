import { databaseStatus } from "@/server/bootstrap";

export const dynamic = "force-dynamic";

export async function GET() {
  try {
    const { db } = await import("@/db");
    const { sql } = await import("drizzle-orm");
    await db.execute(sql`select 1`);
    const status = await databaseStatus();
    return Response.json({ ok: true, db: "up", ...status });
  } catch {
    return Response.json(
      { ok: false, db: "down", schemaReady: false, adminSeeded: false, authReady: false, adminEnvConfigured: false, adminSeedError: "database_unreachable" },
      { status: 503 },
    );
  }
}
