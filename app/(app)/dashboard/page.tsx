import { BotIcon } from "lucide-react";
import type { Metadata } from "next";
import { Suspense } from "react";
import {
  Empty,
  EmptyDescription,
  EmptyHeader,
  EmptyMedia,
  EmptyTitle,
} from "@/components/ui/empty";
import { Skeleton } from "@/components/ui/skeleton";
import { listBots } from "@/lib/bots";

export const metadata: Metadata = { title: "Bots" };

export default function DashboardPage() {
  return (
    <div className="mx-auto flex w-full max-w-4xl flex-1 flex-col gap-6 px-4 py-8 sm:px-8">
      <h1 className="text-2xl font-semibold tracking-tight">Bots</h1>
      <Suspense fallback={<Skeleton className="h-64 w-full rounded-xl" />}>
        <BotList />
      </Suspense>
    </div>
  );
}

async function BotList() {
  const bots = await listBots();

  if (bots.length === 0) {
    return (
      <Empty className="max-h-80 border">
        <EmptyHeader>
          <EmptyMedia variant="icon">
            <BotIcon />
          </EmptyMedia>
          <EmptyTitle>No bots yet</EmptyTitle>
          {/* Phase 3 replaces this with the "Add bot" flow. */}
          <EmptyDescription>Bots you connect from Telegram will be listed here.</EmptyDescription>
        </EmptyHeader>
      </Empty>
    );
  }

  return (
    <ul className="divide-y rounded-xl border">
      {bots.map((bot) => (
        <li key={bot.id} className="flex items-center justify-between gap-4 px-4 py-3">
          <div className="min-w-0">
            <p className="truncate font-medium">{bot.name}</p>
            <p className="truncate text-sm text-muted-foreground">@{bot.username}</p>
          </div>
          <span className="text-sm text-muted-foreground capitalize">{bot.status}</span>
        </li>
      ))}
    </ul>
  );
}
