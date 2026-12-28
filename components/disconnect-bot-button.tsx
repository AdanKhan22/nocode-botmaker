"use client";

import { useState, useTransition } from "react";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import { Button } from "@/components/ui/button";
import { disconnectBotAction } from "@/lib/bots/actions";

export function DisconnectBotButton({ botId, username }: { botId: string; username: string }) {
  const [open, setOpen] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [pending, startTransition] = useTransition();

  function changeOpen(next: boolean) {
    if (pending) return;
    setOpen(next);
    setError(null);
  }

  function disconnect() {
    setError(null);
    // On success the refreshed list no longer includes this bot, which unmounts the dialog.
    startTransition(async () => {
      const result = await disconnectBotAction(botId).catch(() => ({
        status: "error" as const,
        message: "Couldn't reach the server. Check your connection and try again.",
      }));
      if (result.status === "error") startTransition(() => setError(result.message));
    });
  }

  return (
    <AlertDialog open={open} onOpenChange={changeOpen}>
      <AlertDialogTrigger
        render={
          <Button
            variant="ghost"
            className="-mr-3.5 text-muted-foreground"
            aria-label={`Disconnect @${username}`}
          />
        }
      >
        Disconnect
      </AlertDialogTrigger>
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle>Disconnect @{username}?</AlertDialogTitle>
          <AlertDialogDescription>
            BotForge stops running this bot and permanently deletes its flow and logs. The bot
            itself stays in Telegram.
          </AlertDialogDescription>
        </AlertDialogHeader>
        {error && (
          <p role="alert" className="text-sm text-destructive">
            {error}
          </p>
        )}
        <AlertDialogFooter>
          <AlertDialogCancel disabled={pending}>Cancel</AlertDialogCancel>
          <AlertDialogAction variant="destructive" disabled={pending} onClick={disconnect}>
            {pending ? "Disconnecting…" : "Disconnect"}
          </AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
}
