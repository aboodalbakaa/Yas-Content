---
name: add-api-route
description: Steps for add api route in the YAS Influencer app.
---
# Add Api Route
1. Add `src/app/api/.../route.ts`.
2. Define a zod schema and call `readJson`.
3. Call `requireApiRole`.
4. Put writes in a service transaction.
5. Map errors through `handle()`.
6. Add `rateLimit` if the route is public, AI, or a webhook.
7. Add a unit or e2e check and a row in the README if the command surface changed.
