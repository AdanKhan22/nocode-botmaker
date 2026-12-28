# BotForge

Design Telegram bots on a visual canvas and run them without writing code.

You connect a bot you created with [@BotFather](https://t.me/BotFather), build its behaviour as a
flow (triggers → messages → buttons → conditions), and publish. BotForge receives the bot's
Telegram updates through a webhook and runs the published flow.

> Status: being rebuilt from scratch on the `rebuild` branch. The old prototype lives on `master`.

## Stack

- Next.js 16 (App Router, Cache Components), React 19, TypeScript (strict)
- Tailwind CSS v4 + shadcn/ui (Base UI)
- Postgres + Drizzle ORM
- Better Auth (Google and email sign-in links)
- Vitest

## Getting started

```bash
npm install
cp .env.example .env.local   # then set BETTER_AUTH_SECRET and TOKEN_ENCRYPTION_KEY
npm run db:local             # local Postgres, leave it running
npm run db:migrate           # in a second terminal
npm run dev
```

No accounts are needed for local development. `db:local` runs an embedded Postgres that stores its
data in `.data/`, and without a Resend key the sign-in link is printed in the `npm run dev` output.

## Scripts

| Script                | What it does                           |
| --------------------- | -------------------------------------- |
| `npm run dev`         | Start the dev server                   |
| `npm run build`       | Production build                       |
| `npm run lint`        | ESLint                                 |
| `npm run typecheck`   | Generate route types, then `tsc`       |
| `npm test`            | Unit tests (Vitest)                    |
| `npm run format`      | Prettier                               |
| `npm run db:local`    | Local embedded Postgres on port 5433   |
| `npm run db:generate` | Create a migration from schema changes |
| `npm run db:migrate`  | Apply migrations                       |
