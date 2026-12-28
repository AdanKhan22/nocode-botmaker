import { cn } from "cn";
import type { Metadata } from "next";
import { Suspense } from "react";
import { AddBotDialog } from "@/components/add-bot-dialog";
import { DisconnectBotButton } from "@/components/disconnect-bot-button";
import { FirstBotGuide } from "@/components/first-bot-guide";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Skeleton } from "@/components/ui/skeleton";
import { listBots, type BotSummary } from "@/lib/bots";

export const metadata: Metadata = { title: "Bots" };

const statusLabels = {
  active: "Connected",
  paused: "Paused",
  error: "Needs attention",
} satisfies Record<BotSummary["status"], string>;

export default function DashboardPage() {
  return (
    <main className="mx-auto w-full max-w-3xl flex-1 px-5 py-10 sm:px-8 sm:py-14">
      <Suspense fallback={<BotListSkeleton />}>
        <Bots />
      </Suspense>
    </main>
  );
}

async function Bots() {
  const bots = await listBots();
  if (bots.length === 0) return <FirstBotGuide />;

  return (
    <>
      <div className="flex items-center justify-between gap-4">
        <h1 className="text-3xl font-semibold tracking-[-0.03em]">Your bots</h1>
        <AddBotDialog />
      </div>
      <p className="mt-2 max-w-[60ch] text-muted-foreground">
        Your bots are connected but don&apos;t reply yet. Writing their answers is the next thing
        we&apos;re building.
      </p>
      <ul className="mt-8 divide-y border-y">
        {bots.map((bot) => (
          <BotRow key={bot.id} bot={bot} />
        ))}
      </ul>
    </>
  );
}

function BotRow({ bot }: { bot: BotSummary }) {
  return (
    <li className="flex items-center gap-4 py-4">
      <Avatar className="size-12">
        {bot.photo && <AvatarImage src={bot.photo} alt="" />}
        <AvatarFallback className="text-lg font-medium">
          {bot.name.charAt(0).toUpperCase()}
        </AvatarFallback>
      </Avatar>
      <div className="min-w-0 flex-1">
        <h2 className="truncate text-lg leading-snug font-semibold tracking-tight">{bot.name}</h2>
        <p className="flex flex-wrap gap-x-2 text-sm text-muted-foreground">
          <span className={cn(bot.status === "error" && "font-medium text-destructive")}>
            {statusLabels[bot.status]}
          </span>
          <a
            href={`https://t.me/${bot.username}`}
            target="_blank"
            rel="noreferrer"
            className="truncate rounded-sm underline underline-offset-4 outline-none hover:text-foreground focus-visible:ring-3 focus-visible:ring-ring"
          >
            @{bot.username}
          </a>
        </p>
      </div>
      <DisconnectBotButton botId={bot.id} username={bot.username} />
    </li>
  );
}

function BotListSkeleton() {
  return (
    <>
      <Skeleton className="h-9 w-44" />
      <Skeleton className="mt-10 h-20 w-full" />
      <Skeleton className="mt-2 h-20 w-full" />
    </>
  );
}
