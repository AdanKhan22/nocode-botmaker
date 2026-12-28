import "server-only";
import { z } from "zod";

// An unset line in .env.local ("KEY=") arrives as an empty string; treat it as missing.
const optional = z.preprocess(
  (value) => (value === "" ? undefined : value),
  z.string().trim().min(1).optional(),
);

/** Vercel provides these without the protocol. A preview uses its branch's stable address. */
function defaultAppUrl() {
  const { VERCEL_ENV, VERCEL_PROJECT_PRODUCTION_URL, VERCEL_BRANCH_URL } = process.env;
  const host = VERCEL_ENV === "production" ? VERCEL_PROJECT_PRODUCTION_URL : VERCEL_BRANCH_URL;
  return host ? `https://${host}` : "http://localhost:3000";
}

const schema = z.object({
  APP_URL: z.preprocess((value) => value || undefined, z.url().default(defaultAppUrl)),
  DATABASE_URL: z.string("is required").min(1, "is required"),
  BETTER_AUTH_SECRET: z.string("is required").min(32, "must be at least 32 characters"),
  GOOGLE_CLIENT_ID: optional,
  GOOGLE_CLIENT_SECRET: optional,
  RESEND_API_KEY: optional,
  EMAIL_FROM: optional,
  TOKEN_ENCRYPTION_KEY: optional,
  TELEGRAM_API_URL: z.preprocess(
    (value) => value || undefined,
    z.url().default("https://api.telegram.org"),
  ),
});

let cached: z.infer<typeof schema> | undefined;

/** Validated on first use rather than at import, so `next build` works without secrets. */
export function getEnv() {
  if (cached) return cached;
  const result = schema.safeParse(process.env);
  if (!result.success) {
    const problems = result.error.issues.map((i) => `${i.path.join(".")} ${i.message}`).join("; ");
    throw new Error(`Invalid environment: ${problems}. See .env.example.`);
  }
  cached = result.data;
  return cached;
}
