---
name: seed-demo-data
description: Steps for seed demo data in the YAS Influencer app.
---
# Seed Demo Data
1. Add fictional `.example` rows only.
2. Upsert on natural keys and call `recordSaleEvent` for money.
3. Keep the mulberry32 seed fixed.
4. Re-run `npm run db:reset` and confirm counts stay the same.
