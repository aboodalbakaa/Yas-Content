# YAS Influencer

YAS Marketing runs percentage-of-sales deals with brand partners. This app is the internal desk for that work: ops builds a campaign around a master discount code, pushes it to influencers, and each creator who joins receives their own code and `/r/[code]` tracking link. Sales arrive by CSV or signed webhook. A payout ledger records what the brand owes YAS, what YAS owes the creator, and what YAS keeps.

There is no public brand marketplace and no card checkout. Payouts are recorded here and paid outside the app.

## Stack

Next.js 16, React 19, Tailwind CSS 4, PostgreSQL, Drizzle ORM, Better Auth. Optional Gemini via `@google/genai`. If `GOOGLE_API_KEY` is empty, the content studio uses a deterministic template.

## Setup

```bash
npm ci
cp .env.example .env.local
# fill DATABASE_URL, BETTER_AUTH_SECRET, BETTER_AUTH_URL, NEXT_PUBLIC_APP_URL,
# WEBHOOK_SIGNING_SECRET, IP_HASH_SALT, CRON_SECRET, DEMO_ADMIN_PASSWORD, DEMO_INFLUENCER_PASSWORD
# set NEXT_PUBLIC_DEMO_MODE=true for one-click demo login
npm run db:migrate
npm run db:seed
npm run dev
```

Demo accounts, when seeded:

- Admin: `admin@yas-demo.example`
- Influencer: `maya@yas-demo.example`

Passwords come from `DEMO_ADMIN_PASSWORD` and `DEMO_INFLUENCER_PASSWORD`. With `NEXT_PUBLIC_DEMO_MODE=true`, the login page can enter those accounts without putting passwords in the browser bundle.

`npm run db:seed` is idempotent. It refuses to run when `NODE_ENV=production` unless `ALLOW_DEMO_SEED=true`.

## Scripts

`dev`, `build`, `start`, `lint`, `typecheck`, `test`, `db:generate`, `db:migrate`, `db:seed`, `db:reset`, `cap:sync`.

## Mobile

The Capacitor shell loads `CAP_SERVER_URL`. See `MOBILE_GUIDE.md`. Release sync must use https (`CAP_RELEASE=true`).
