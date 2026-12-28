import { eq } from "drizzle-orm";
import { z } from "zod";
import { getDb } from "@/lib/db";
import { bots } from "@/lib/db/schema";
import { isValidWebhookSecret } from "@/lib/telegram/webhook-secret";

/** Telegram delivers each connected bot's updates here. */
export async function POST(request: Request, { params }: RouteContext<"/api/telegram/[botId]">) {
  const { botId } = await params;
  const bot = z.uuid().safeParse(botId).success
    ? (
        await getDb()
          .select({ webhookSecret: bots.webhookSecret })
          .from(bots)
          .where(eq(bots.id, botId))
      )[0]
    : undefined;

  const received = request.headers.get("x-telegram-bot-api-secret-token");
  if (!bot || !isValidWebhookSecret(received, bot.webhookSecret)) {
    return new Response(null, { status: 401 });
  }

  // Phase 4 runs the published flow here. Until then, acknowledge so Telegram doesn't retry.
  return new Response(null, { status: 200 });
}
