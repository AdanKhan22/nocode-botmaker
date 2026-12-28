"use client";

import { useState, type FormEvent } from "react";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Field, FieldLabel, FieldSeparator } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { authClient } from "@/lib/auth/client";

const callbacks = { callbackURL: "/dashboard", errorCallbackURL: "/signin" };

// Codes Better Auth appends to errorCallbackURL.
function describeLinkError(code: string) {
  if (code === "INVALID_TOKEN" || code === "EXPIRED_TOKEN") {
    return "That sign-in link has expired or was already used. Request a new one.";
  }
  if (code === "access_denied") return "Google sign-in was cancelled.";
  return "Sign-in didn't complete. Try again.";
}

type Props = { googleEnabled: boolean; emailEnabled: boolean; linkError?: string };

export function SignInForm({ googleEnabled, emailEnabled, linkError }: Props) {
  const [email, setEmail] = useState("");
  const [pending, setPending] = useState<"google" | "email" | null>(null);
  const [sentTo, setSentTo] = useState<string | null>(null);
  const [error, setError] = useState(linkError ? describeLinkError(linkError) : null);

  async function run(method: "google" | "email", request: () => Promise<{ error: unknown }>) {
    setPending(method);
    setError(null);
    try {
      const result = await request();
      if (!result.error) return true;
      const { status } = result.error as { status?: number };
      setError(
        status === 429
          ? "Too many attempts. Wait a minute, then try again."
          : "Sign-in failed. Try again in a moment.",
      );
    } catch {
      setError("Couldn't reach the server. Check your connection and try again.");
    }
    setPending(null);
    return false;
  }

  async function sendLink(event: FormEvent) {
    event.preventDefault();
    if (await run("email", () => authClient.signIn.magicLink({ email, ...callbacks }))) {
      setSentTo(email);
      setPending(null);
    }
  }

  if (sentTo) {
    return (
      <div role="status" className="flex flex-col items-start gap-4">
        <Alert>
          <AlertTitle>Check your email</AlertTitle>
          <AlertDescription>
            We sent a sign-in link to {sentTo}. It works once and expires in 10 minutes.
          </AlertDescription>
        </Alert>
        <Button variant="link" className="px-0" onClick={() => setSentTo(null)}>
          Use a different email
        </Button>
      </div>
    );
  }

  if (!googleEnabled && !emailEnabled) {
    return (
      <Alert>
        <AlertTitle>Sign-in isn&apos;t open yet</AlertTitle>
        <AlertDescription>
          BotForge is still being built. You can try the demo bot on the homepage. Running your own
          copy? See .env.example to turn sign-in on.
        </AlertDescription>
      </Alert>
    );
  }

  return (
    <div className="flex flex-col gap-5">
      {error && (
        <Alert variant="destructive">
          <AlertDescription>{error}</AlertDescription>
        </Alert>
      )}
      {googleEnabled && (
        <Button
          variant="outline"
          size="lg"
          disabled={pending !== null}
          onClick={() =>
            run("google", () => authClient.signIn.social({ provider: "google", ...callbacks }))
          }
        >
          {pending === "google" ? "Opening Google…" : "Continue with Google"}
        </Button>
      )}
      {googleEnabled && emailEnabled && <FieldSeparator>or</FieldSeparator>}
      {emailEnabled && (
        <form onSubmit={sendLink} className="flex flex-col gap-4">
          <Field>
            <FieldLabel htmlFor="email">Email</FieldLabel>
            <Input
              id="email"
              type="email"
              autoComplete="email"
              required
              value={email}
              onChange={(event) => setEmail(event.target.value)}
            />
          </Field>
          <Button type="submit" size="lg" disabled={pending !== null}>
            {pending === "email" ? "Sending link…" : "Email me a sign-in link"}
          </Button>
        </form>
      )}
    </div>
  );
}
