import { randomBytes, randomUUID } from "node:crypto";
import { and, eq } from "drizzle-orm";
import type { PgDatabase, PgQueryResultHKT } from "drizzle-orm/pg-core";
import { decrypt, encrypt } from "@/lib/crypto";
import * as schema from "@/lib/db/schema";
import { bots } from "@/lib/db/schema";
import { createTelegramClient, TelegramError } from "@/lib/telegram/client";

/** Passed in rather than imported, so tests can use an in-memory database and a fake Telegram. */
export type ConnectionDeps = {
  db: PgDatabase<PgQueryResultHKT, typeof schema>;
  encryptionKey: Buffer;
  appUrl: string;
  telegramApiUrl: string;
};

export type ConnectResult =
  | { status: "connected" }
  /** The bot already sends its updates to another service, which connecting would cut off. */
  | { status: "in-use"; username: string; host: string }
  | { status: "error"; message: string };

export type DisconnectResult = { status: "disconnected" } | { status: "error"; message: string };

const TOKEN_PATTERN = /^\d+:[\w-]{30,}$/;
const UNREACHABLE = "Couldn't reach Telegram. Try again in a moment.";

const webhookPrefix = (appUrl: string) => new URL("/api/telegram/", appUrl).href;

export async function connectBot(
  { db, encryptionKey, appUrl, telegramApiUrl }: ConnectionDeps,
  { ownerId, token, takeOver }: { ownerId: string; token: string; takeOver: boolean },
): Promise<ConnectResult> {
  if (!TOKEN_PATTERN.test(token)) {
    return {
      status: "error",
      message: "That doesn't look like a bot token. Copy the whole line BotFather sent you.",
    };
  }

  const telegram = createTelegramClient(token, telegramApiUrl);
  try {
    const me = await telegram.getMe();

    const [existing] = await db
      .select({ ownerId: bots.ownerId })
      .from(bots)
      .where(eq(bots.telegramBotId, me.id));
    if (existing) return alreadyConnected(me.username, existing.ownerId === ownerId);

    const [webhook, photo] = await Promise.all([
      telegram.getWebhookInfo(),
      telegram.getPhoto(me.id).catch(() => null), // decorative, so never a reason to fail
    ]);
    const usedElsewhere = webhook.url !== "" && !webhook.url.startsWith(webhookPrefix(appUrl));
    if (usedElsewhere && !takeOver) {
      return { status: "in-use", username: me.username, host: hostOf(webhook.url) };
    }

    const id = randomUUID();
    const webhookSecret = randomBytes(32).toString("base64url");
    const inserted = await db
      .insert(bots)
      .values({
        id,
        ownerId,
        telegramBotId: me.id,
        username: me.username,
        name: me.first_name,
        photo,
        tokenEncrypted: encrypt(token, encryptionKey, id),
        webhookSecret,
      })
      .onConflictDoNothing({ target: bots.telegramBotId })
      .returning({ id: bots.id });
    if (inserted.length === 0) return alreadyConnected(me.username, false);

    try {
      if (appUrl.startsWith("https://")) {
        await telegram.setWebhook({
          url: webhookPrefix(appUrl) + id,
          secret_token: webhookSecret,
          allowed_updates: ["message", "callback_query"],
          // Don't answer messages people sent before the bot was connected.
          drop_pending_updates: true,
        });
      } else if (webhook.url) {
        // Telegram only calls https URLs. Local development polls, which needs no webhook set.
        await telegram.deleteWebhook();
      }
    } catch (error) {
      await db.delete(bots).where(eq(bots.id, id));
      throw error;
    }
    return { status: "connected" };
  } catch (error) {
    if (!(error instanceof TelegramError)) throw error;
    console.error(error.message);
    return {
      status: "error",
      message: error.isBadToken
        ? "Telegram didn't accept that token. Check it in BotFather, or generate a new one."
        : error.code === null
          ? UNREACHABLE
          : "Telegram refused the connection. Try again in a moment.",
    };
  }
}

export async function disconnectBot(
  { db, encryptionKey, appUrl, telegramApiUrl }: ConnectionDeps,
  { ownerId, botId }: { ownerId: string; botId: string },
): Promise<DisconnectResult> {
  const owned = and(eq(bots.id, botId), eq(bots.ownerId, ownerId));
  const [bot] = await db.select({ token: bots.tokenEncrypted }).from(bots).where(owned);
  if (!bot) return { status: "disconnected" };

  try {
    const token = decrypt(bot.token, encryptionKey, botId);
    const telegram = createTelegramClient(token, telegramApiUrl);
    // Leave the webhook alone if the bot has since been pointed at another service.
    const { url } = await telegram.getWebhookInfo();
    if (url.startsWith(webhookPrefix(appUrl))) await telegram.deleteWebhook();
  } catch (error) {
    if (error instanceof TelegramError && error.code === null) {
      return { status: "error", message: UNREACHABLE };
    }
    // A revoked token or changed encryption key must not make the bot impossible to remove.
    console.error(`Removing bot ${botId} without clearing its webhook:`, error);
  }

  await db.delete(bots).where(owned);
  return { status: "disconnected" };
}

function alreadyConnected(username: string, byThisUser: boolean): ConnectResult {
  return {
    status: "error",
    message: byThisUser
      ? `@${username} is already connected.`
      : `@${username} is already connected to another BotForge account.`,
  };
}

function hostOf(url: string) {
  return URL.canParse(url) ? new URL(url).host : "another service";
}
