import { cn } from "cn";
import type { ReactNode } from "react";
import { ConnectBotForm } from "@/components/connect-bot-form";
import { buttonVariants } from "@/components/ui/button";

/** Shown instead of an empty list, so the first bot is set up on the page rather than in a dialog. */
export function FirstBotGuide() {
  return (
    <section aria-labelledby="first-bot">
      <h1 id="first-bot" className="text-3xl font-semibold tracking-[-0.03em]">
        Connect your first bot
      </h1>
      <p className="mt-2 max-w-[60ch] text-muted-foreground">
        It takes about two minutes. Keep Telegram open next to this page.
      </p>
      <ol className="mt-10">
        <GuideStep number={1} title="Open BotFather in Telegram">
          <p>BotFather is Telegram&apos;s own bot for making bots.</p>
          <a
            href="https://t.me/BotFather"
            target="_blank"
            rel="noreferrer"
            className={cn(buttonVariants({ variant: "outline" }), "mt-4")}
          >
            Open @BotFather
          </a>
        </GuideStep>
        <GuideStep number={2} title="Create the bot">
          <p>
            Send <code className="rounded bg-muted px-1.5 py-0.5 font-mono text-sm">/newbot</code>,
            then choose a name and a username. Already have a bot? Send{" "}
            <code className="rounded bg-muted px-1.5 py-0.5 font-mono text-sm">/token</code>{" "}
            instead.
          </p>
        </GuideStep>
        <GuideStep number={3} title="Paste its token">
          <div className="mt-4 max-w-lg text-foreground">
            <ConnectBotForm />
          </div>
        </GuideStep>
      </ol>
    </section>
  );
}

function GuideStep({
  number,
  title,
  children,
}: {
  number: number;
  title: string;
  children: ReactNode;
}) {
  return (
    <li className="grid grid-cols-[2.5rem_1fr] border-t py-6 last:pb-0">
      <span aria-hidden="true" className="text-lg text-muted-foreground tabular-nums">
        {number}
      </span>
      <h2 className="text-lg font-semibold tracking-tight">{title}</h2>
      <div className="col-start-2 mt-1 max-w-[60ch] text-muted-foreground">{children}</div>
    </li>
  );
}
