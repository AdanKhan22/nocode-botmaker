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
- Better Auth (Google sign-in)
- Vitest

## Getting started

```bash
npm install
cp .env.example .env.local   # then fill in the values
npm run dev
```

## Scripts

| Script              | What it does                     |
| ------------------- | -------------------------------- |
| `npm run dev`       | Start the dev server             |
| `npm run build`     | Production build                 |
| `npm run lint`      | ESLint                           |
| `npm run typecheck` | Generate route types, then `tsc` |
| `npm test`          | Unit tests (Vitest)              |
| `npm run format`    | Prettier                         |
