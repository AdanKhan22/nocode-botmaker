import "server-only";
import { attachDatabasePool } from "@vercel/functions";
import { drizzle, type NodePgDatabase } from "drizzle-orm/node-postgres";
import { Pool } from "pg";
import { getEnv } from "@/lib/env";
import * as schema from "./schema";

// Kept on globalThis so dev hot reloads reuse the pool instead of leaking connections.
const globalForDb = globalThis as unknown as { db?: NodePgDatabase<typeof schema> };

export function getDb() {
  globalForDb.db ??= drizzle(createPool(), { schema });
  return globalForDb.db;
}

function createPool() {
  const pool = new Pool({
    connectionString: getEnv().DATABASE_URL,
    max: 5,
    idleTimeoutMillis: 5_000,
  });
  // An idle connection dropped by the server emits an error, which would otherwise crash Node.
  pool.on("error", (error) => console.error("Idle database connection failed:", error.message));
  // On Vercel, closes idle connections before the instance is suspended. No effect elsewhere.
  attachDatabasePool(pool);
  return pool;
}
