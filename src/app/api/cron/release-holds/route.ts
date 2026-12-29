import { and, eq, lte } from "drizzle-orm";
import { db } from "@/db";
import { users } from "@/db/schema";
import { payoutLedger } from "@/db/schema/ledger";
import { ApiError } from "@/lib/errors";
import { handle, json } from "@/server/http";
import { notify } from "@/server/services/notifications";

export const GET = handle(async (req) => {
  const secret = process.env.CRON_SECRET;
  const header = req.headers.get("authorization") ?? "";
  if (!secret || header !== `Bearer ${secret}`) throw new ApiError(401, "unauthorized", "Unauthorized");
  const due = await db
    .select({ id: payoutLedger.id })
    .from(payoutLedger)
    .where(and(eq(payoutLedger.status, "pending"), lte(payoutLedger.eligibleAt, new Date())));
  const admins = await db.select({ id: users.id }).from(users).where(eq(users.role, "admin"));
  if (due.length && admins.length) {
    for (const admin of admins) {
      await notify({
        userId: admin.id,
        type: "payout_approved",
        title: `${due.length} ledger entries are eligible`,
        body: "Review and approve them in the payout waterfall.",
        href: "/admin/payouts",
      });
    }
  }
  return json({ approvedCandidates: due.length });
});
