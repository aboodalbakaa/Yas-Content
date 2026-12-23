---
name: add-db-table
description: Steps for add db table in the YAS Influencer app.
---
# Add Db Table
1. Edit the schema file.
2. Export it from `src/db/schema/index.ts` and add relations.
3. Run `npm run db:generate` and read the SQL.
4. Run `npm run db:migrate`.
5. Extend `scripts/seed.ts`.
6. Run `npm run typecheck`.
