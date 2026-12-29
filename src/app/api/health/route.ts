import { databaseStatus } from "@/server/bootstrap";
import { clientAddress } from "@/lib/http-url";
import { rateLimit } from "@/lib/rate-limit";
import { ApiError } from "@/lib/errors";

export const dynamic = "force-dynamic";

export async function GET(request: Request) {
  try {
    await rateLimit(`health:${clientAddress(request.headers.get("x-forwarded-for"))}`, 60, "1 m");
    const { db } = await import("@/db");
    const { sql } = await import("drizzle-orm");
    await db.execute(sql`select 1`);
    const status = await databaseStatus();
    return Response.json({ ok: true, db: "up", ...status });
  } catch (error) {
    if (error instanceof ApiError) {
      return Response.json({ ok: false, db: "up", error: error.message }, { status: error.status });
    }
    return Response.json(
      { ok: false, db: "down", schemaReady: false, adminSeeded: false, authReady: false, adminEnvConfigured: false, adminSeedError: "database_unreachable" },
      { status: 503 },
    );
  }
}
