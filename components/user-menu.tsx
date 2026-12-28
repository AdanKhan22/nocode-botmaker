"use client";

import { useTheme } from "next-themes";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { authClient } from "@/lib/auth/client";
import type { CurrentUser } from "@/lib/auth/session";

export function UserMenu({ user }: { user: CurrentUser }) {
  const { resolvedTheme, setTheme } = useTheme();
  const [signOutFailed, setSignOutFailed] = useState(false);
  // Magic-link accounts start without a name.
  const label = user.name || user.email;

  async function signOut() {
    setSignOutFailed(false);
    const { error } = await authClient.signOut().catch((cause: unknown) => ({ error: cause }));
    if (error) return setSignOutFailed(true);
    // Full load, so no signed-in content stays in the client router cache.
    // eslint-disable-next-line @next/next/no-location-assign-relative-destination
    window.location.assign("/signin");
  }

  return (
    <div className="flex items-center gap-3">
      {signOutFailed && (
        <p role="alert" className="text-sm text-destructive">
          Couldn&apos;t sign out. Try again.
        </p>
      )}
      <DropdownMenu>
        <DropdownMenuTrigger render={<Button variant="ghost" className="-mr-3.5" />}>
          Account
        </DropdownMenuTrigger>
        <DropdownMenuContent align="end" className="w-60">
          <div className="px-2 py-1.5 text-sm">
            <p className="truncate font-medium">{label}</p>
            {user.name && <p className="truncate text-muted-foreground">{user.email}</p>}
          </div>
          <DropdownMenuSeparator />
          <DropdownMenuItem onClick={() => setTheme(resolvedTheme === "dark" ? "light" : "dark")}>
            <span className="hidden dark:inline">Use light theme</span>
            <span className="dark:hidden">Use dark theme</span>
          </DropdownMenuItem>
          <DropdownMenuItem onClick={signOut}>Sign out</DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>
    </div>
  );
}
