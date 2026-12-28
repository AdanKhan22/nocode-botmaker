"use client";

import { cn } from "cn";
import { useState, useTransition, type FormEvent, type ReactNode, type Ref } from "react";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Field, FieldDescription, FieldError, FieldLabel } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { connectBotAction } from "@/lib/bots/actions";
import type { ConnectResult } from "@/lib/bots/connection";

type Props = {
  inputRef?: Ref<HTMLInputElement>;
  onConnected?: () => void;
  onPendingChange?: (pending: boolean) => void;
  /** Extra buttons shown before the submit button. */
  actions?: ReactNode;
};

export function ConnectBotForm({ inputRef, onConnected, onPendingChange, actions }: Props) {
  const [token, setToken] = useState("");
  const [result, setResult] = useState<ConnectResult | null>(null);
  const [pending, startTransition] = useTransition();
  const inUse = result?.status === "in-use" ? result : null;

  function submit(event: FormEvent) {
    event.preventDefault();
    onPendingChange?.(true);
    startTransition(async () => {
      const next = await connectBotAction({ token, takeOver: inUse !== null }).catch(
        (): ConnectResult => ({
          status: "error",
          message: "Couldn't reach the server. Check your connection and try again.",
        }),
      );
      startTransition(() => {
        onPendingChange?.(false);
        if (next.status === "connected") {
          setToken("");
          onConnected?.();
        } else {
          setResult(next);
        }
      });
    });
  }

  return (
    <form onSubmit={submit} className="flex flex-col gap-5">
      <Field data-invalid={result?.status === "error" || undefined}>
        <FieldLabel htmlFor="bot-token">Bot token</FieldLabel>
        <Input
          ref={inputRef}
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
            Its messages currently go to {inUse.host}. If you connect it here, that service stops
            receiving them.
          </AlertDescription>
        </Alert>
      )}
      <div className={cn("flex flex-col-reverse gap-2 sm:flex-row", actions && "sm:justify-end")}>
        {actions}
        <Button type="submit" disabled={pending}>
          {pending ? "Connecting…" : inUse ? "Connect anyway" : "Connect bot"}
        </Button>
      </div>
    </form>
  );
}
