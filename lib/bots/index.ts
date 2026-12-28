import "server-only";
import { desc, eq } from "drizzle-orm";
import { requireUser } from "@/lib/auth/session";
import { getDb } from "@/lib/db";
import { bots } from "@/lib/db/schema";

/** The signed-in user's bots. Selects columns explicitly so tokens never leave the server. */
export async function listBots() {
  const user = await requireUser();
  return getDb()
    .select({
      id: bots.id,
      name: bots.name,
      username: bots.username,
      photo: bots.photo,
      status: bots.status,
    })
    .from(bots)
    .where(eq(bots.ownerId, user.id))
    .orderBy(desc(bots.createdAt));
}

export type BotSummary = Awaited<ReturnType<typeof listBots>>[number];
