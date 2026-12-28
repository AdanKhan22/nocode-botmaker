import { createServer } from "node:http";
import type { AddressInfo } from "node:net";

export type FakeBot = {
  id: number;
  first_name: string;
  username: string;
  webhook?: string;
  photo?: Buffer;
};
type Call = { token: string; method: string; params: Record<string, unknown> };

/** Just enough of the Bot API to connect and disconnect bots without touching Telegram. */
export async function startFakeTelegram(bots: Record<string, FakeBot>, port = 0) {
  const calls: Call[] = [];
  /** Methods that should fail, mapped to the error code Telegram would send. */
  const failures = new Map<string, number>();

  const server = createServer(async (request, response) => {
    const chunks: Buffer[] = [];
    for await (const chunk of request) chunks.push(chunk);
    const [, isFile, token, method] = request.url!.match(/^\/(file\/)?bot([^/]+)\/(.+)$/) ?? [];
    const bot = bots[token];

    if (isFile) return response.end(bot.photo);

    const params = JSON.parse(Buffer.concat(chunks).toString() || "{}");
    calls.push({ token, method, params });
    const send = (status: number, body: object) =>
      response
        .writeHead(status, { "Content-Type": "application/json" })
        .end(JSON.stringify(status === 200 ? { ok: true, ...body } : { ok: false, ...body }));

    const failure = bot ? failures.get(method) : 401;
    if (failure) return send(failure, { error_code: failure, description: "Nope" });

    switch (method) {
      case "getMe":
        return send(200, { result: { ...bot, webhook: undefined, photo: undefined } });
      case "getWebhookInfo":
        return send(200, { result: { url: bot.webhook ?? "" } });
      case "setWebhook":
        bot.webhook = params.url;
        return send(200, { result: true });
      case "deleteWebhook":
        bot.webhook = "";
        return send(200, { result: true });
      case "getUserProfilePhotos":
        return send(200, {
          result: {
            photos: bot.photo
              ? [
                  [
                    { file_id: "big", width: 640 },
                    { file_id: "small", width: 160 },
                  ],
                ]
              : [],
          },
        });
      case "getFile":
        return send(200, { result: { file_path: `photos/${params.file_id}.jpg` } });
      default:
        return send(404, { error_code: 404, description: "Not Found" });
    }
  });

  await new Promise<void>((resolve) => server.listen(port, "127.0.0.1", resolve));
  return {
    url: `http://127.0.0.1:${(server.address() as AddressInfo).port}`,
    bots,
    calls,
    failures,
    stop: () => new Promise((resolve) => server.close(resolve)),
  };
}
