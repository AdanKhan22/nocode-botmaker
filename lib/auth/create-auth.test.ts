import { PGlite } from "@electric-sql/pglite";
import { eq } from "drizzle-orm";
import { drizzle } from "drizzle-orm/pglite";
import { migrate } from "drizzle-orm/pglite/migrator";
import { afterAll, beforeAll, expect, test } from "vitest";
import * as schema from "@/lib/db/schema";
import { createAuth } from "./create-auth";

const baseURL = "http://localhost:3000";
const client = new PGlite();
const db = drizzle(client, { schema });
const sent: { email: string; url: string }[] = [];
const auth = createAuth({
  db,
  baseURL,
  secret: "test-secret-that-is-at-least-32-characters",
  sendMagicLink: async (message) => void sent.push(message),
});

beforeAll(() => migrate(db, { migrationsFolder: "./drizzle" }), 30_000);
afterAll(() => client.close());

async function requestLink(email: string) {
  const response = await auth.handler(
    new Request(`${baseURL}/api/auth/sign-in/magic-link`, {
      method: "POST",
      headers: { "Content-Type": "application/json", Origin: baseURL },
      body: JSON.stringify({ email, callbackURL: "/dashboard", errorCallbackURL: "/signin" }),
    }),
  );
  expect(response.status).toBe(200);
  return sent.at(-1)!.url;
}

function cookieFrom(response: Response) {
  return response.headers
    .getSetCookie()
    .map((cookie) => cookie.split(";")[0])
    .join("; ");
}

test("a magic link creates the user and a working session", async () => {
  const response = await auth.handler(new Request(await requestLink("ada@example.com")));
  expect(response.headers.get("location")).toContain("/dashboard");

  const session = await auth.api.getSession({
    headers: new Headers({ cookie: cookieFrom(response) }),
    query: { disableRefresh: true },
  });
  expect(session?.user).toMatchObject({ email: "ada@example.com", emailVerified: true });
});

test("a magic link only works once", async () => {
  const url = await requestLink("once@example.com");
  await auth.handler(new Request(url));
  const second = await auth.handler(new Request(url));

  expect(second.headers.get("location")).toContain("/signin?error=INVALID_TOKEN");
  expect(cookieFrom(second)).not.toContain("session_token");
});

test("the link token is not stored in plain text", async () => {
  const token = new URL(await requestLink("hash@example.com")).searchParams.get("token")!;
  const rows = await db.select().from(schema.verification);
  expect(rows.length).toBeGreaterThan(0);
  expect(JSON.stringify(rows)).not.toContain(token);
});

test("signing out ends the session", async () => {
  const cookie = cookieFrom(await auth.handler(new Request(await requestLink("bye@example.com"))));
  await auth.handler(
    new Request(`${baseURL}/api/auth/sign-out`, {
      method: "POST",
      headers: { cookie, Origin: baseURL },
    }),
  );
  expect(await auth.api.getSession({ headers: new Headers({ cookie }) })).toBeNull();
});

test("a bot can only be connected once, and goes when its owner does", async () => {
  await auth.handler(new Request(await requestLink("owner@example.com")));
  const [owner] = await db
    .select()
    .from(schema.user)
    .where(eq(schema.user.email, "owner@example.com"));
  const bot = {
    ownerId: owner.id,
    telegramBotId: 7_000_000_001,
    username: "test_bot",
    name: "Test",
    tokenEncrypted: "x",
    webhookSecret: "y",
  };
  await db.insert(schema.bots).values(bot);
  await expect(db.insert(schema.bots).values(bot)).rejects.toThrow();

  await db.delete(schema.user).where(eq(schema.user.id, owner.id));
  expect(await db.select().from(schema.bots)).toHaveLength(0);
});
