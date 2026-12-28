import { z } from "zod";

const TIMEOUT_MS = 10_000;
const MAX_PHOTO_BYTES = 100_000;

const envelope = z.union([
  z.object({ ok: z.literal(true), result: z.unknown() }),
  z.object({ ok: z.literal(false), error_code: z.number(), description: z.string() }),
]);
const botUser = z.object({ id: z.number(), first_name: z.string(), username: z.string() });
const webhookInfo = z.object({ url: z.string() });
const photos = z.object({
  photos: z.array(z.array(z.object({ file_id: z.string(), width: z.number() }))),
});
const file = z.object({ file_path: z.string() });

/**
 * `code` is Telegram's error code, or null when Telegram couldn't be reached.
 * Request URLs contain the bot token, so they never go into the message or cause.
 */
export class TelegramError extends Error {
  constructor(
    method: string,
    readonly code: number | null,
    description: string,
  ) {
    super(`Telegram ${method} failed: ${description}`);
    this.name = "TelegramError";
  }

  /** Telegram answers 401 for a revoked token and 404 for one that never existed. */
  get isBadToken() {
    return this.code === 401 || this.code === 404;
  }
}

export function createTelegramClient(token: string, apiUrl: string) {
  async function request(method: string, url: string, init?: RequestInit) {
    try {
      return await fetch(url, { ...init, signal: AbortSignal.timeout(TIMEOUT_MS) });
    } catch {
      throw new TelegramError(method, null, "no response");
    }
  }

  async function call<T>(method: string, result: z.ZodType<T>, params: object = {}): Promise<T> {
    const response = await request(method, `${apiUrl}/bot${token}/${method}`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(params),
    });
    const body = envelope.safeParse(await response.json().catch(() => null));
    if (!body.success) throw new TelegramError(method, null, `HTTP ${response.status}`);
    if (!body.data.ok) {
      throw new TelegramError(method, body.data.error_code, body.data.description);
    }
    const parsed = result.safeParse(body.data.result);
    if (!parsed.success) throw new TelegramError(method, null, "unexpected response");
    return parsed.data;
  }

  return {
    getMe: () => call("getMe", botUser),
    getWebhookInfo: () => call("getWebhookInfo", webhookInfo),
    setWebhook: (params: {
      url: string;
      secret_token: string;
      allowed_updates: string[];
      drop_pending_updates: boolean;
    }) => call("setWebhook", z.literal(true), params),
    deleteWebhook: () => call("deleteWebhook", z.literal(true)),

    /** The profile photo as a data URI, or null if there is none. */
    async getPhoto(userId: number) {
      const { photos: found } = await call("getUserProfilePhotos", photos, {
        user_id: userId,
        limit: 1,
      });
      const smallest = found[0]?.toSorted((a, b) => a.width - b.width)[0];
      if (!smallest) return null;
      const { file_path } = await call("getFile", file, { file_id: smallest.file_id });
      const response = await request("file", `${apiUrl}/file/bot${token}/${file_path}`);
      if (!response.ok) return null;
      const bytes = Buffer.from(await response.arrayBuffer());
      if (bytes.length > MAX_PHOTO_BYTES) return null;
      return `data:image/jpeg;base64,${bytes.toString("base64")}`;
    },
  };
}
