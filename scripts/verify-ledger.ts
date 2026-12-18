import { sql } from "drizzle-orm";
import { db } from "../src/db";

async function main() {
  const rows = await db.execute(sql`
    select count(*)::int as violations
    from (
      select sale_event_id,
        coalesce(sum(amount_minor) filter (where entry_type = 'brand_commission'), 0) as brand,
        coalesce(sum(amount_minor) filter (where entry_type = 'influencer_commission'), 0) as influencer,
        coalesce(sum(amount_minor) filter (where entry_type = 'yas_net'), 0) as yas
      from payout_ledger
      group by sale_event_id
    ) totals
    where brand <> influencer + yas
  `);
  const table = rows as unknown as { rows?: { violations: number }[] };
  const violations = Number(table.rows?.[0]?.violations ?? 0);
  console.log(JSON.stringify({ violations }));
  if (violations !== 0) process.exit(1);
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});
