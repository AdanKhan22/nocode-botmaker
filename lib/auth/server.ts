import "server-only";
import { getDb } from "@/lib/db";
import { getEnv } from "@/lib/env";
import { createAuth } from "./create-auth";
import { sendMagicLinkEmail } from "./email";

let auth: ReturnType<typeof createAuth> | undefined;

export function getGoogleConfig() {
  const { GOOGLE_CLIENT_ID: clientId, GOOGLE_CLIENT_SECRET: clientSecret } = getEnv();
  return clientId && clientSecret ? { clientId, clientSecret } : undefined;
}

export function getAuth() {
  auth ??= createAuth({
    db: getDb(),
    baseURL: getEnv().APP_URL,
    secret: getEnv().BETTER_AUTH_SECRET,
    google: getGoogleConfig(),
    sendMagicLink: sendMagicLinkEmail,
  });
  return auth;
}
