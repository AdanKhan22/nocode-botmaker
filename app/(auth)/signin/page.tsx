import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { Suspense } from "react";
import { Skeleton } from "@/components/ui/skeleton";
import { isEmailSignInEnabled } from "@/lib/auth/email";
import { getGoogleConfig } from "@/lib/auth/server";
import { getCurrentUser } from "@/lib/auth/session";
import { SignInForm } from "./signin-form";

export const metadata: Metadata = { title: "Sign in" };

export default function SignInPage({ searchParams }: PageProps<"/signin">) {
  return (
    <main className="mx-auto flex w-full max-w-sm flex-1 flex-col justify-center gap-8 px-6 py-16">
      <div className="flex flex-col gap-2">
        <Link href="/" className="text-sm font-medium text-muted-foreground hover:text-foreground">
          BotForge
        </Link>
        <h1 className="text-2xl font-semibold tracking-tight">Sign in</h1>
        <p className="text-sm text-muted-foreground">New here? Signing in creates your account.</p>
      </div>
      <Suspense fallback={<Skeleton className="h-36 w-full" />}>
        <SignInOptions searchParams={searchParams} />
      </Suspense>
    </main>
  );
}

async function SignInOptions({ searchParams }: Pick<PageProps<"/signin">, "searchParams">) {
  const [{ error }, user] = await Promise.all([searchParams, getCurrentUser()]);
  if (user) redirect("/dashboard");

  return (
    <SignInForm
      googleEnabled={Boolean(getGoogleConfig())}
      emailEnabled={isEmailSignInEnabled()}
      linkError={typeof error === "string" ? error : undefined}
    />
  );
}
