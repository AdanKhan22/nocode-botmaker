# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Users

Community admins: people who run Telegram groups and channels. They answer the same questions, post
the same rules and welcome the same newcomers over and over, usually from a phone and in spare time.
They don't write code.

## Product Purpose

BotForge lets an admin design how a Telegram bot replies and then runs that bot for them. Success is
an admin connecting a bot and having it answer its first real message without help.

## Positioning

The bot's behaviour is drawn as a flow (triggers, messages, buttons, conditions), and BotForge hosts
it. The admin never touches a server or code.

## Operating Context

- Bots are created in Telegram with @BotFather, which issues the token that BotForge needs.
- A bot has one webhook, so connecting it to BotForge stops any other service receiving its messages.

## Capabilities and Constraints

- Works today: sign-in with Google or an email link, connecting and disconnecting bots.
- Not built yet: the flow engine (bots don't reply), the visual flow editor, message logs, bot
  settings. Never present these as available.
- Undecided: pricing, plans and licence.

## Brand Commitments

- Name: BotForge.
- The user wants to keep the original prototype's guided, step-by-step way of building a bot.
- Simple and intuitive, with the restraint of Apple or Vercel but not a copy of either. Follow HCI
  principles. The user rejected green/yellow sign colours, mint on black, and decorative icons.

## Evidence on Hand

No customers, testimonials, usage numbers or benchmarks exist. Don't invent any. Demonstration bots
and chats are allowed when they're clearly examples.

## Product Principles

1. One clear next step at a time.
2. Show the conversation the bot will have, not the machinery behind it.
3. Say plainly what works and what doesn't yet.
4. Treat a bot token like a password.
