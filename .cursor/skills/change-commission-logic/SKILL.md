---
name: change-commission-logic
description: Steps for change commission logic in the YAS Influencer app.
---
# Change Commission Logic
1. Read the waterfall rules in the product spec.
2. Change `src/lib/commission.ts`.
3. Add a failing test first.
4. Run `npm test`, including the property test and the Glow Serum numbers.
5. Confirm ledger idempotency keys still hold.
