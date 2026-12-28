import "server-only";
import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { cache } from "react";
import { getAuth } from "./server";

/** The signed-in user, or null. Deduplicated per request; call it inside <Suspense>. */
export const getCurrentUser = cache(async () => {
  // Read the request first: it stops prerendering, so builds never reach the database or secrets.
  const requestHeaders = await headers();
  const session = await getAuth().api.getSession({
    headers: requestHeaders,
    // Server Components can't write the renewed cookie, so don't extend the session here.
    query: { disableRefresh: true },
  });
  if (!session) return null;
  const { id, name, email, image } = session.user;
  return { id, name, email, image: image ?? null };
});

export type CurrentUser = NonNullable<Awaited<ReturnType<typeof getCurrentUser>>>;

/** Use in every page, action and query that touches user data. */
export async function requireUser() {
  const user = await getCurrentUser();
  if (!user) redirect("/signin");
  return user;
}
