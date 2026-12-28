import { randomBytes } from "node:crypto";
import { PGlite } from "@electric-sql/pglite";
import { drizzle } from "drizzle-orm/pglite";
import { migrate } from "drizzle-orm/pglite/migrator";
import { afterAll, afterEach, beforeAll, beforeEach, expect, test, vi } from "vitest";
import { decrypt } from "@/lib/crypto";
import * as schema from "@/lib/db/schema";
import { startFakeTelegram } from "@/tests/fake-telegram";
import { connectBot, disconnectBot, type ConnectionDeps } from "./connection";

const TOKEN = `1001:${"a".repeat(35)}`;
const client = new PGlite();
const db = drizzle(client, { schema });
let telegram: Awaited<ReturnType<typeof startFakeTelegram>>;
let deps: ConnectionDeps;
let errorLog: ReturnType<typeof vi.spyOn>;

beforeAll(async () => {
  await migrate(db, { migrationsFolder: "./drizzle" });
  await db.insert(schema.user).values([
    { id: "ada", name: "Ada", email: "ada@example.com" },
    { id: "bob", name: "Bob", email: "bob@example.com" },
  ]);
}, 30_000);
afterAll(() => client.close());

beforeEach(async () => {
  errorLog = vi.spyOn(console, "error").mockImplementation(() => {});
  telegram = await startFakeTelegram({
    [TOKEN]: { id: 1001, first_name: "Shop", username: "shop_bot", photo: Buffer.from("jpeg") },
  });
  deps = {
    db,
    encryptionKey: randomBytes(32),
    appUrl: "https://botforge.test",
    telegramApiUrl: telegram.url,
  };
});
afterEach(async () => {
  // Whatever happened in the test, the token must not reach the logs.
  expect(JSON.stringify(errorLog.mock.calls.map(String))).not.toContain(TOKEN);
  errorLog.mockRestore();
  await telegram.stop();
  await db.delete(schema.bots);
});

const connect = (input: { ownerId?: string; token?: string; takeOver?: boolean } = {}) =>
  connectBot(deps, { ownerId: "ada", token: TOKEN, takeOver: false, ...input });
const methods = () => telegram.calls.map((call) => call.method);

test("connects a bot, encrypts its token and registers the webhook", async () => {
  expect(await connect()).toEqual({ status: "connected" });

  const [bot] = await db.select().from(schema.bots);
  expect(bot).toMatchObject({ ownerId: "ada", telegramBotId: 1001, username: "shop_bot" });
  expect(bot.photo).toBe(`data:image/jpeg;base64,${Buffer.from("jpeg").toString("base64")}`);
  expect(bot.tokenEncrypted).not.toContain(TOKEN);
  expect(decrypt(bot.tokenEncrypted, deps.encryptionKey, bot.id)).toBe(TOKEN);

  expect(telegram.calls.find((call) => call.method === "getFile")?.params.file_id).toBe("small");
  expect(telegram.calls.find((call) => call.method === "setWebhook")?.params).toMatchObject({
    url: `https://botforge.test/api/telegram/${bot.id}`,
    secret_token: bot.webhookSecret,
  });
});

test("doesn't register a webhook on http, which Telegram would refuse", async () => {
  deps.appUrl = "http://localhost:3000";
  expect(await connect()).toEqual({ status: "connected" });
  expect(methods()).not.toContain("setWebhook");
});

test("rejects malformed tokens without calling Telegram", async () => {
  expect(await connect({ token: "../getMe?x=" })).toMatchObject({ status: "error" });
  expect(telegram.calls).toHaveLength(0);
});

test("explains a token Telegram rejects", async () => {
  expect(await connect({ token: `9:${"b".repeat(35)}` })).toMatchObject({
    message: expect.stringContaining("didn't accept that token"),
  });
});

test("explains when Telegram can't be reached", async () => {
  deps.telegramApiUrl = "http://127.0.0.1:1";
  expect(await connect()).toMatchObject({
    message: expect.stringContaining("Couldn't reach Telegram"),
  });
});

test("asks before taking a bot over from another service", async () => {
  telegram.bots[TOKEN].webhook = "https://other.example/hook?key=1";
  expect(await connect()).toEqual({
    status: "in-use",
    username: "shop_bot",
    host: "other.example",
  });
  expect(methods()).not.toContain("setWebhook");
  expect(await db.select().from(schema.bots)).toHaveLength(0);

  expect(await connect({ takeOver: true })).toEqual({ status: "connected" });
  expect(telegram.bots[TOKEN].webhook).toContain("https://botforge.test/");
});

test("refuses a bot that is already connected", async () => {
  await connect();
  expect(await connect()).toMatchObject({ message: "@shop_bot is already connected." });
  expect(await connect({ ownerId: "bob" })).toMatchObject({
    message: expect.stringContaining("another BotForge account"),
  });
});

test("connecting twice at once keeps one bot", async () => {
  const results = await Promise.all([connect(), connect()]);
  expect(results.map((result) => result.status).sort()).toEqual(["connected", "error"]);
  expect(await db.select().from(schema.bots)).toHaveLength(1);
});

test("doesn't keep the bot if the webhook can't be registered", async () => {
  telegram.failures.set("setWebhook", 400);
  expect(await connect()).toMatchObject({ status: "error" });
  expect(await db.select().from(schema.bots)).toHaveLength(0);
});

test("a missing photo doesn't stop a connection", async () => {
  telegram.failures.set("getUserProfilePhotos", 400);
  expect(await connect()).toEqual({ status: "connected" });
});

async function connectedBotId() {
  await connect();
  return (await db.select().from(schema.bots))[0].id;
}

test("disconnecting clears the webhook and deletes the bot", async () => {
  const botId = await connectedBotId();
  expect(await disconnectBot(deps, { ownerId: "ada", botId })).toEqual({ status: "disconnected" });
  expect(telegram.bots[TOKEN].webhook).toBe("");
  expect(await db.select().from(schema.bots)).toHaveLength(0);
});

test("only the owner can disconnect a bot", async () => {
  const botId = await connectedBotId();
  await disconnectBot(deps, { ownerId: "bob", botId });
  expect(await db.select().from(schema.bots)).toHaveLength(1);
  expect(methods()).not.toContain("deleteWebhook");
});

test("disconnecting leaves another service's webhook alone", async () => {
  const botId = await connectedBotId();
  telegram.bots[TOKEN].webhook = "https://other.example/hook";
  await disconnectBot(deps, { ownerId: "ada", botId });
  expect(telegram.bots[TOKEN].webhook).toBe("https://other.example/hook");
  expect(await db.select().from(schema.bots)).toHaveLength(0);
});

test("a bot with a revoked token can still be removed", async () => {
  const botId = await connectedBotId();
  telegram.failures.set("getWebhookInfo", 401);
  expect(await disconnectBot(deps, { ownerId: "ada", botId })).toEqual({ status: "disconnected" });
  expect(await db.select().from(schema.bots)).toHaveLength(0);
});

test("keeps the bot if Telegram can't be reached to clear the webhook", async () => {
  const botId = await connectedBotId();
  deps.telegramApiUrl = "http://127.0.0.1:1";
  expect(await disconnectBot(deps, { ownerId: "ada", botId })).toMatchObject({ status: "error" });
  expect(await db.select().from(schema.bots)).toHaveLength(1);
});
