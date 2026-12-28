import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { Suspense } from "react";
import { Logo } from "@/components/logo";
import { Skeleton } from "@/components/ui/skeleton";
import { isEmailSignInEnabled } from "@/lib/auth/email";
import { getGoogleConfig } from "@/lib/auth/server";
import { getCurrentUser } from "@/lib/auth/session";
import { SignInForm } from "./signin-form";

export const metadata: Metadata = { title: "Sign in" };

export default function SignInPage({ searchParams }: PageProps<"/signin">) {
  return (
    <main className="flex flex-1 flex-col px-5 sm:px-8">
      <div className="flex h-16 items-center">
        <Logo href="/" />
      </div>
      <div className="mx-auto w-full max-w-sm pt-[12vh] pb-16">
        <h1 className="text-4xl font-semibold tracking-[-0.03em]">Sign in</h1>
        <p className="mt-2 text-muted-foreground">New here? This creates your account.</p>
        <div className="mt-8">
          <Suspense fallback={<Skeleton className="h-36 w-full" />}>
            <SignInOptions searchParams={searchParams} />
          </Suspense>
        </div>
      </div>
    </main>
  );
}

async function SignInOptions({ searchParams }: Pick<PageProps<"/signin">, "searchParams">) {
  const { error } = await searchParams;
  // A deployment can go live before its secrets are added. Explain that instead of crashing.
  const { DATABASE_URL, BETTER_AUTH_SECRET } = process.env;
  if (!DATABASE_URL || !BETTER_AUTH_SECRET) {
    return <SignInForm googleEnabled={false} emailEnabled={false} />;
  }

  const user = await getCurrentUser();
  if (user) redirect("/dashboard");

  return (
    <SignInForm
      googleEnabled={Boolean(getGoogleConfig())}
      emailEnabled={isEmailSignInEnabled()}
      linkError={typeof error === "string" ? error : undefined}
    />
  );
}
