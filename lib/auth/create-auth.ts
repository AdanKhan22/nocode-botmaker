import { drizzleAdapter } from "better-auth/adapters/drizzle";
import { betterAuth } from "better-auth";
import { nextCookies } from "better-auth/next-js";
import { magicLink } from "better-auth/plugins";
import * as schema from "@/lib/db/schema";

type Options = {
  db: Parameters<typeof drizzleAdapter>[0];
  baseURL: string;
  secret: string;
  google?: { clientId: string; clientSecret: string };
  sendMagicLink: (message: { email: string; url: string }) => Promise<void>;
};

/** Takes its dependencies as arguments so tests can run it on an in-memory database. */
export function createAuth({ db, baseURL, secret, google, sendMagicLink }: Options) {
  return betterAuth({
    appName: "BotForge",
    baseURL,
    secret,
    database: drizzleAdapter(db, { provider: "pg", schema }),
    socialProviders: google ? { google } : {},
    account: { encryptOAuthTokens: true },
    session: { expiresIn: 60 * 60 * 24 * 30 },
    // In-memory counters don't survive or share across serverless instances.
    rateLimit: { storage: "database" },
    plugins: [
      magicLink({
        expiresIn: 60 * 10,
        storeToken: "hashed",
        sendMagicLink: ({ email, url }) => sendMagicLink({ email, url }),
      }),
      nextCookies(), // must stay last
    ],
  });
}
