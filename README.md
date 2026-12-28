<div align="center">

# BotForge

**Answer it once. Your bot does the rest.**

A no-code builder for Telegram bots that answer the questions your group keeps asking.

[**Live demo**](https://nocode-botmaker.vercel.app) · [Quick start](#quick-start) · [Roadmap](#roadmap) · [Report a bug](https://github.com/AdanKhan22/nocode-botmaker/issues/new)

[![CI](https://github.com/AdanKhan22/nocode-botmaker/actions/workflows/ci.yml/badge.svg)](https://github.com/AdanKhan22/nocode-botmaker/actions/workflows/ci.yml)
![Status: in development](https://img.shields.io/badge/status-in_development-f59e0b)
![Next.js 16](https://img.shields.io/badge/Next.js-16-000?logo=nextdotjs)
![TypeScript](https://img.shields.io/badge/TypeScript-strict-3178c6?logo=typescript&logoColor=white)
![Postgres](https://img.shields.io/badge/Postgres-4169e1?logo=postgresql&logoColor=white)

</div>

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="docs/home-dark.jpg">
  <img src="docs/home-light.jpg" alt="The BotForge homepage, with a demo bot: tap a question on the left, edit its answer on the right">
</picture>

## Roadmap

BotForge is being built in the open. You can connect bots today; they start replying once the flow
engine lands.

- [x] **Accounts:** sign in with Google or an email link, no password
- [x] **Bots:** paste a token from [@BotFather](https://t.me/BotFather) and your bot is connected
- [ ] **Flow engine:** bots answer messages _(next)_
- [ ] **Visual editor:** drag, drop and connect messages, buttons and conditions
- [ ] **Logs and settings:** see every conversation and edit the bot's profile
- [ ] **Public launch**

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="docs/dashboard-dark.jpg">
  <img src="docs/dashboard-light.jpg" alt="The BotForge dashboard with four Telegram bots, three connected and one paused">
</picture>

## Quick start

You only need [Node.js 24+](https://nodejs.org). The database is built in.

```bash
git clone https://github.com/AdanKhan22/nocode-botmaker.git
cd nocode-botmaker
npm install
cp .env.example .env.local
```

Fill in `BETTER_AUTH_SECRET` and `TOKEN_ENCRYPTION_KEY` in `.env.local`. Run
`openssl rand -base64 32` once for each. Then start everything:

```bash
npm run dev:local
```

This starts the database, creates its tables and runs the app.

Open [localhost:3000](http://localhost:3000) and enter any email address. Your sign-in link appears
in the terminal. To start again with an empty database, delete the `.data` folder.

## Security

A bot token gives full control of a bot, so BotForge treats it like a password:

- Tokens are encrypted with AES-256-GCM before they reach the database.
- Every bot gets its own webhook secret, and requests without it are rejected.
- If a bot is already used by another service, BotForge warns you before taking it over.

## Built with

[Next.js](https://nextjs.org) · [React](https://react.dev) · [Tailwind CSS](https://tailwindcss.com) ·
[shadcn/ui](https://ui.shadcn.com) · [Drizzle](https://orm.drizzle.team) ·
[Better Auth](https://better-auth.com) · [Vitest](https://vitest.dev)

<details>
<summary><b>Developer reference</b></summary>

### Commands

| Command               | What it does                                   |
| --------------------- | ---------------------------------------------- |
| `npm test`            | Run the tests. No database or Telegram needed. |
| `npm run lint`        | Check the code with ESLint                     |
| `npm run typecheck`   | Check the types                                |
| `npm run format`      | Format the code                                |
| `npm run db:generate` | Create a migration after changing the schema   |

### Where things are

| Folder          | Contents                                   |
| --------------- | ------------------------------------------ |
| `app/`          | Pages, sign-in and Telegram webhook routes |
| `components/`   | Interface components                       |
| `lib/bots/`     | Connecting, listing and disconnecting bots |
| `lib/telegram/` | Telegram API client and webhook checks     |
| `lib/db/`       | Database schema                            |

### Running in production

On Vercel with a Postgres database such as Neon, each deployment updates the database tables before
it goes live. You need `DATABASE_URL`, `BETTER_AUTH_SECRET`, `TOKEN_ENCRYPTION_KEY`, and either Google
or email sign-in. [`.env.example`](.env.example) explains every setting. Give preview deployments
their own database, because they update its tables too.

</details>
