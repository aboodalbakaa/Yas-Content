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
# WEBHOOK_SIGNING_SECRET, IP_HASH_SALT, CRON_SECRET
# optional local demo: DEMO_ADMIN_PASSWORD, DEMO_INFLUENCER_PASSWORD, NEXT_PUBLIC_DEMO_MODE=true
# first real admin: ADMIN_EMAIL and ADMIN_PASSWORD (10+ characters)
npm run db:migrate
npm run dev
```

The live site starts with an empty database. It creates the first admin only when `ADMIN_EMAIL` and `ADMIN_PASSWORD` are set, on boot or with `npm run admin:create`. Public sign-up stays an influencer account. There is no open admin sign-up and no one-click admin login in production.

`npm run db:seed` loads sample brands, creators, and sales for local development only. It refuses a production process and any database that is not on localhost. One-click demo buttons appear only when `NEXT_PUBLIC_DEMO_MODE=true` and `NODE_ENV` is not production. Sample passwords come from `DEMO_ADMIN_PASSWORD` and `DEMO_INFLUENCER_PASSWORD`.

## Scripts

`dev`, `build`, `start`, `lint`, `typecheck`, `test`, `db:generate`, `db:migrate`, `db:seed`, `admin:create`, `db:reset`, `cap:sync`.

## Feedback

Maryaan’s review notes and how to send them back are in [MARYAAN_FEEDBACK.md](MARYAAN_FEEDBACK.md).

## Mobile

The Capacitor shell loads `CAP_SERVER_URL`. See `MOBILE_GUIDE.md`. Release sync must use https (`CAP_RELEASE=true`).
