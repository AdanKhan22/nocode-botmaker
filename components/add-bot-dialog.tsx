"use client";

import { PlusIcon } from "lucide-react";
import { useRef, useState, useTransition, type FormEvent } from "react";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Field, FieldDescription, FieldError, FieldLabel } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { connectBotAction } from "@/lib/bots/actions";
import type { ConnectResult } from "@/lib/bots/connection";

export function AddBotDialog() {
  const [open, setOpen] = useState(false);
  const tokenInput = useRef<HTMLInputElement>(null);
  const [token, setToken] = useState("");
  const [result, setResult] = useState<ConnectResult | null>(null);
  const [pending, startTransition] = useTransition();
  const inUse = result?.status === "in-use" ? result : null;

  function changeOpen(next: boolean) {
    setOpen(next);
    // Don't keep the token in memory once the dialog is closed.
    setToken("");
    setResult(null);
  }

  function submit(event: FormEvent) {
    event.preventDefault();
    startTransition(async () => {
      const next = await connectBotAction({ token, takeOver: inUse !== null }).catch(
        (): ConnectResult => ({
          status: "error",
          message: "Couldn't reach the server. Check your connection and try again.",
        }),
      );
      startTransition(() => {
        if (next.status === "connected") changeOpen(false);
        else setResult(next);
      });
    });
  }

  return (
    <Dialog open={open} onOpenChange={(next) => !pending && changeOpen(next)}>
      <DialogTrigger render={<Button />}>
        <PlusIcon />
        Add bot
      </DialogTrigger>
      <DialogContent initialFocus={tokenInput}>
        <form onSubmit={submit} className="contents">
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
          <Field data-invalid={result?.status === "error" || undefined}>
            <FieldLabel htmlFor="bot-token">Bot token</FieldLabel>
            <Input
              ref={tokenInput}
              id="bot-token"
              className="font-mono"
              placeholder="123456789:ABCdef…"
              autoComplete="off"
              spellCheck={false}
              required
              value={token}
              aria-invalid={result?.status === "error" || undefined}
              aria-describedby="bot-token-help"
              onChange={(event) => {
                setToken(event.target.value);
                setResult(null);
              }}
            />
            {result?.status === "error" && <FieldError>{result.message}</FieldError>}
            <FieldDescription id="bot-token-help">
              Anyone with this token controls the bot. It&apos;s encrypted before it&apos;s saved.
            </FieldDescription>
          </Field>
          {inUse && (
            <Alert>
              <AlertTitle>@{inUse.username} is used by another service</AlertTitle>
              <AlertDescription>
                Its messages currently go to {inUse.host}. If you connect it here, that service
                stops receiving them.
              </AlertDescription>
            </Alert>
          )}
          <DialogFooter>
            <DialogClose render={<Button variant="outline" />} disabled={pending}>
              Cancel
            </DialogClose>
            <Button type="submit" disabled={pending}>
              {pending ? "Connecting…" : inUse ? "Connect anyway" : "Connect"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
