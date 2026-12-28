# BotForge

[![CI](https://github.com/AdanKhan22/nocode-botmaker/actions/workflows/ci.yml/badge.svg?branch=rebuild)](https://github.com/AdanKhan22/nocode-botmaker/actions/workflows/ci.yml)

A no-code platform for building and hosting Telegram bots. Connect a bot, design how it
behaves on a visual canvas, and let BotForge run it.

![The BotForge dashboard, listing three connected Telegram bots](docs/dashboard.jpg)

> [!NOTE]
> BotForge is in active development. You can sign in and connect bots today, but bots don't reply to
> messages yet: the flow engine and visual editor come next. See the [roadmap](#roadmap).

## Features

- **Connect a bot in seconds.** Paste a token from [@BotFather](https://t.me/BotFather). BotForge
  checks it with Telegram and imports the bot's name and photo.
- **Safe takeovers.** If a bot already sends its messages to another service, BotForge tells you
  which one and asks before switching it over.
- **Encrypted tokens.** Bot tokens are encrypted with AES-256-GCM before they're stored.
- **Verified webhooks.** Each bot has its own secret, and requests without it are rejected.
- **Passwordless sign-in.** Use Google or a link sent by email.
- **Light and dark themes**, on desktop and mobile.

## Roadmap

- [x] Accounts, database and dashboard
- [x] Connect and disconnect Telegram bots
- [ ] Flow engine that answers messages, with local development support
- [ ] Visual flow editor: triggers, messages, buttons and conditions
- [ ] Bot settings and message logs
- [ ] Landing page and production deployment

## Tech stack

| Area      | Tools                                                                |
| --------- | -------------------------------------------------------------------- |
| Framework | [Next.js 16](https://nextjs.org) (App Router), React 19, TypeScript  |
| Interface | Tailwind CSS v4, [shadcn/ui](https://ui.shadcn.com) on Base UI       |
| Data      | Postgres, [Drizzle ORM](https://orm.drizzle.team)                    |
| Sign-in   | [Better Auth](https://better-auth.com)                               |
| Testing   | Vitest, with in-memory Postgres (PGlite) and a fake Telegram Bot API |

## Getting started

You need [Node.js](https://nodejs.org) 24 or later. You don't need Docker, a hosted database or any
third-party accounts.

1. Clone the repository and install its dependencies:

   ```bash
   git clone -b rebuild https://github.com/AdanKhan22/nocode-botmaker.git
   cd nocode-botmaker
   npm install
   ```

2. Create your settings file:

   ```bash
   cp .env.example .env.local
   ```

   Set `BETTER_AUTH_SECRET` and `TOKEN_ENCRYPTION_KEY` in it, using a different value for each.
   `openssl rand -base64 32` generates one.

3. Start the local database and leave it running. Its data is stored in `.data/`:

   ```bash
   npm run db:local
   ```

4. In a second terminal, create the tables and start the app:

   ```bash
   npm run db:migrate
   npm run dev
   ```

5. Open [localhost:3000](http://localhost:3000) and sign in with any email address. The sign-in link
   is printed in the terminal running `npm run dev`.

## Configuration

| Variable                                   | Required        | Purpose                                                     |
| ------------------------------------------ | --------------- | ----------------------------------------------------------- |
| `APP_URL`                                  | In production   | Public address of the app. Telegram webhooks need `https`.  |
| `DATABASE_URL`                             | Yes             | Postgres connection string                                  |
| `BETTER_AUTH_SECRET`                       | Yes             | Signs sessions                                              |
| `TOKEN_ENCRYPTION_KEY`                     | To connect bots | Encrypts bot tokens. Changing it makes saved bots unusable. |
| `GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET` | No              | Google sign-in                                              |
| `RESEND_API_KEY`, `EMAIL_FROM`             | No              | Email sign-in. In development, links are printed instead.   |

In production, set up Google or email sign-in, or both. Without either, nobody can sign in.

## Project structure

```text
app/                 Pages, plus the auth and Telegram webhook routes
components/          Interface components (ui/ holds the shadcn/ui primitives)
lib/auth/            Sign-in and sessions
lib/bots/            Connecting, listing and disconnecting bots
lib/db/              Database schema and client
lib/telegram/        Telegram Bot API client and webhook verification
drizzle/             Database migrations
tests/               Fake Telegram server used by the tests
```

## Scripts

| Script                | What it does                              |
| --------------------- | ----------------------------------------- |
| `npm run dev`         | Start the development server              |
| `npm run build`       | Create a production build                 |
| `npm test`            | Run the tests                             |
| `npm run lint`        | Check the code with ESLint                |
| `npm run typecheck`   | Generate route types and check TypeScript |
| `npm run format`      | Format the code with Prettier             |
| `npm run db:local`    | Run a local Postgres on port 5433         |
| `npm run db:generate` | Create a migration from schema changes    |
| `npm run db:migrate`  | Apply migrations                          |

Every push to `master` or `rebuild`, and every pull request, runs the format, lint, type, test and
build checks.
