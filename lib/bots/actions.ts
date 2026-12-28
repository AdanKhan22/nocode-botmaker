"use server";

import { refresh } from "next/cache";
import { z } from "zod";
import { requireUser } from "@/lib/auth/session";
import { parseEncryptionKey } from "@/lib/crypto";
import { getDb } from "@/lib/db";
import { getEnv } from "@/lib/env";
import {
  connectBot,
  disconnectBot,
  type ConnectionDeps,
  type ConnectResult,
  type DisconnectResult,
} from "./connection";

const connectInput = z.object({ token: z.string().trim().max(200), takeOver: z.boolean() });

const FAILED = { status: "error", message: "Something went wrong. Try again." } as const;

/** Drizzle puts query parameters, such as the webhook secret, in its message but not its cause. */
function logFailure(label: string, error: unknown) {
  console.error(label, error instanceof Error && error.cause ? error.cause : error);
}

function getDeps(): ConnectionDeps {
  const env = getEnv();
  return {
    db: getDb(),
    encryptionKey: parseEncryptionKey(env.TOKEN_ENCRYPTION_KEY),
    appUrl: env.APP_URL,
    telegramApiUrl: env.TELEGRAM_API_URL,
  };
}

export async function connectBotAction(input: {
  token: string;
  takeOver: boolean;
}): Promise<ConnectResult> {
  const { id: ownerId } = await requireUser();
  const parsed = connectInput.safeParse(input);
  if (!parsed.success) return FAILED;
  try {
    const result = await connectBot(getDeps(), { ownerId, ...parsed.data });
    if (result.status === "connected") refresh();
    return result;
  } catch (error) {
    logFailure("Connecting a bot failed:", error);
    return FAILED;
  }
}

export async function disconnectBotAction(botId: string): Promise<DisconnectResult> {
  const { id: ownerId } = await requireUser();
  if (!z.uuid().safeParse(botId).success) return FAILED;
  try {
    const result = await disconnectBot(getDeps(), { ownerId, botId });
    if (result.status === "disconnected") refresh();
    return result;
  } catch (error) {
    logFailure("Disconnecting a bot failed:", error);
    return FAILED;
  }
}
