"use client";

import { ChevronsUpDownIcon, LogOutIcon, MoonIcon, SunIcon } from "lucide-react";
import { useTheme } from "next-themes";
import { useState } from "react";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { SidebarMenu, SidebarMenuButton, SidebarMenuItem } from "@/components/ui/sidebar";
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
    <SidebarMenu>
      {signOutFailed && (
        <p role="alert" className="px-2 text-xs text-destructive">
          Couldn&apos;t sign out. Try again.
        </p>
      )}
      <SidebarMenuItem>
        <DropdownMenu>
          <DropdownMenuTrigger render={<SidebarMenuButton size="lg" />}>
            <Avatar>
              {user.image && <AvatarImage src={user.image} alt="" referrerPolicy="no-referrer" />}
              <AvatarFallback>{label.charAt(0).toUpperCase()}</AvatarFallback>
            </Avatar>
            <span className="grid flex-1 text-left leading-tight">
              <span className="truncate font-medium">{label}</span>
              {user.name && (
                <span className="truncate text-xs text-muted-foreground">{user.email}</span>
              )}
            </span>
            <ChevronsUpDownIcon className="ml-auto" />
          </DropdownMenuTrigger>
          <DropdownMenuContent side="top">
            <DropdownMenuItem onClick={() => setTheme(resolvedTheme === "dark" ? "light" : "dark")}>
              <SunIcon className="hidden dark:block" />
              <MoonIcon className="dark:hidden" />
              Switch theme
            </DropdownMenuItem>
            <DropdownMenuSeparator />
            <DropdownMenuItem onClick={signOut}>
              <LogOutIcon />
              Sign out
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </SidebarMenuItem>
    </SidebarMenu>
  );
}
