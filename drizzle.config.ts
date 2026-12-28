import { existsSync } from "node:fs";
import { defineConfig } from "drizzle-kit";

// Neon's Vercel integration sets this direct connection. Migrations need it because they rely on
// session features that the pooled one doesn't support. Read before .env.local is loaded, so
// settings pulled from Vercel can't point local migrations at a hosted database.
const directUrl = process.env.DATABASE_URL_UNPOOLED;

// drizzle-kit doesn't read Next's env files. Variables already set take priority.
if (existsSync(".env.local")) process.loadEnvFile(".env.local");

export default defineConfig({
  dialect: "postgresql",
  schema: "./lib/db/schema.ts",
  out: "./drizzle",
  dbCredentials: { url: directUrl || process.env.DATABASE_URL || "" },
});
