import { BotIcon } from "lucide-react";
import type { Metadata } from "next";
import { Suspense } from "react";
import { AddBotDialog } from "@/components/add-bot-dialog";
import { DisconnectBotButton } from "@/components/disconnect-bot-button";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import {
  Empty,
  EmptyDescription,
  EmptyHeader,
  EmptyMedia,
  EmptyTitle,
} from "@/components/ui/empty";
import { Skeleton } from "@/components/ui/skeleton";
import { listBots, type BotSummary } from "@/lib/bots";

export const metadata: Metadata = { title: "Bots" };

const statusBadges = {
  active: { label: "Connected", variant: "secondary" },
  paused: { label: "Paused", variant: "outline" },
  error: { label: "Needs attention", variant: "destructive" },
} as const satisfies Record<BotSummary["status"], object>;

export default function DashboardPage() {
  return (
    <div className="mx-auto flex w-full max-w-4xl flex-1 flex-col gap-6 px-4 py-8 sm:px-8">
      <div className="flex items-center justify-between gap-4">
        <h1 className="text-2xl font-semibold tracking-tight">Bots</h1>
        <AddBotDialog />
      </div>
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
          <EmptyDescription>
            Create a bot with @BotFather in Telegram, then add it here with its token.
          </EmptyDescription>
        </EmptyHeader>
      </Empty>
    );
  }

  return (
    <ul className="divide-y rounded-xl border">
      {bots.map((bot) => (
        <li key={bot.id} className="flex items-center gap-3 px-4 py-3">
          <Avatar size="lg">
            {bot.photo && <AvatarImage src={bot.photo} alt="" />}
            <AvatarFallback>{bot.name.charAt(0).toUpperCase()}</AvatarFallback>
          </Avatar>
          <div className="min-w-0 flex-1">
            <p className="truncate font-medium">{bot.name}</p>
            <a
              href={`https://t.me/${bot.username}`}
              target="_blank"
              rel="noreferrer"
              className="block truncate text-sm text-muted-foreground hover:underline"
            >
              @{bot.username}
            </a>
          </div>
          <Badge variant={statusBadges[bot.status].variant}>{statusBadges[bot.status].label}</Badge>
          <DisconnectBotButton botId={bot.id} username={bot.username} />
        </li>
      ))}
    </ul>
  );
}
