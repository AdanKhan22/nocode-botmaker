import { Suspense } from "react";
import { Logo } from "@/components/logo";
import { Skeleton } from "@/components/ui/skeleton";
import { UserMenu } from "@/components/user-menu";
import { requireUser } from "@/lib/auth/session";

export default function AppLayout({ children }: LayoutProps<"/">) {
  return (
    <>
      <header className="border-b">
        <div className="mx-auto flex h-16 w-full max-w-3xl items-center justify-between px-5 sm:px-8">
          <Logo href="/dashboard" />
          <Suspense fallback={<Skeleton className="h-9 w-20" />}>
            <CurrentUserMenu />
          </Suspense>
        </div>
      </header>
      {children}
    </>
  );
}

async function CurrentUserMenu() {
  return <UserMenu user={await requireUser()} />;
}
