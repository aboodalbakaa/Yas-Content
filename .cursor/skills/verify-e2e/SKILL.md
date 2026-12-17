---
name: verify-e2e
description: Steps for verify e2e in the YAS Influencer app.
---
# Verify E2E
1. `npm ci`
2. Fill `.env.local` from `.env.example` and leave `GOOGLE_API_KEY` empty.
3. `npm run typecheck && npm run lint && npm test`
4. `npm run db:migrate && npm run db:seed` twice; counts must match.
5. `npm run build && npm run start`
6. Demo admin login, push a campaign, influencer join, `/r/[code]` 302, studio template badge, CSV dry-run then commit, ledger check via `scripts/verify-ledger.ts`.
