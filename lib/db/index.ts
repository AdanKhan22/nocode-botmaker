import "server-only";
import { drizzle, type NodePgDatabase } from "drizzle-orm/node-postgres";
import { Pool } from "pg";
import { getEnv } from "@/lib/env";
import * as schema from "./schema";

// Kept on globalThis so dev hot reloads reuse the pool instead of leaking connections.
const globalForDb = globalThis as unknown as { db?: NodePgDatabase<typeof schema> };

export function getDb() {
  globalForDb.db ??= drizzle(new Pool({ connectionString: getEnv().DATABASE_URL, max: 5 }), {
    schema,
  });
  return globalForDb.db;
}
