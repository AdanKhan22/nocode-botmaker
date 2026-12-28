"use client";

import { useRef, useState } from "react";
import { ConnectBotForm } from "@/components/connect-bot-form";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";

export function AddBotDialog() {
  const [open, setOpen] = useState(false);
  const [pending, setPending] = useState(false);
  const tokenInput = useRef<HTMLInputElement>(null);

  return (
    <Dialog open={open} onOpenChange={(next) => !pending && setOpen(next)}>
      <DialogTrigger render={<Button />}>Add bot</DialogTrigger>
      {/* Closing unmounts the form, so the token doesn't stay in memory. */}
      <DialogContent initialFocus={tokenInput}>
        <DialogHeader>
          <DialogTitle>Add a bot</DialogTitle>
          <DialogDescription>
            Send /newbot to{" "}
            <a href="https://t.me/BotFather" target="_blank" rel="noreferrer">
              @BotFather
            </a>{" "}
            in Telegram, then paste the token it gives you.
          </DialogDescription>
        </DialogHeader>
        <ConnectBotForm
          inputRef={tokenInput}
          onConnected={() => setOpen(false)}
          onPendingChange={setPending}
          actions={
            <DialogClose render={<Button variant="outline" />} disabled={pending}>
              Cancel
            </DialogClose>
          }
        />
      </DialogContent>
    </Dialog>
  );
}
