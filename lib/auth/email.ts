import "server-only";
import { getEnv } from "@/lib/env";

/** Email sign-in works when Resend is configured, and in development via the server console. */
export function isEmailSignInEnabled() {
  const { RESEND_API_KEY, EMAIL_FROM } = getEnv();
  return Boolean(RESEND_API_KEY && EMAIL_FROM) || process.env.NODE_ENV === "development";
}

export async function sendMagicLinkEmail({ email, url }: { email: string; url: string }) {
  const { RESEND_API_KEY, EMAIL_FROM } = getEnv();

  if (!RESEND_API_KEY || !EMAIL_FROM) {
    // Never log sign-in links outside development: anyone with the link can sign in.
    if (process.env.NODE_ENV !== "development") throw new Error("Email sign-in is not configured");
    console.log(`\nSign-in link for ${email}:\n${url}\n`);
    return;
  }

  const response = await fetch("https://api.resend.com/emails", {
    method: "POST",
    headers: { Authorization: `Bearer ${RESEND_API_KEY}`, "Content-Type": "application/json" },
    body: JSON.stringify({
      from: EMAIL_FROM,
      to: email,
      subject: "Sign in to BotForge",
      text: `Open this link to sign in to BotForge:\n\n${url}\n\nIt works once and expires in 10 minutes. If you didn't ask for it, ignore this email.`,
    }),
  });
  if (!response.ok) throw new Error(`Sending the sign-in email failed (${response.status})`);
}
