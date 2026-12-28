import Link from "next/link";
import { BotDemo } from "@/components/bot-demo";
import { Logo } from "@/components/logo";
import { buttonVariants } from "@/components/ui/button";

const steps = [
  {
    title: "Create a bot in Telegram",
    text: "Message @BotFather. It asks for a name and gives you a token.",
  },
  {
    title: "Paste the token",
    text: "BotForge finds your bot and connects it. There’s nothing to install.",
  },
  {
    title: "Write the answers",
    text: "Choose what people can tap and what the bot says back. We’re building this step now.",
  },
];

export default function Home() {
  return (
    <div className="mx-auto flex w-full max-w-5xl flex-1 flex-col px-5 sm:px-8">
      <header className="flex h-16 items-center justify-between">
        <Logo href="/" />
        <Link href="/signin" className={buttonVariants({ variant: "ghost", className: "-mr-3.5" })}>
          Sign in
        </Link>
      </header>

      <main>
        <section className="pt-14 text-center sm:pt-20">
          <h1 className="text-[clamp(1.7rem,8.6vw,4.75rem)] leading-[1.04] font-semibold tracking-[-0.04em] text-balance">
            Answer it once.
            <br /> Your bot does the rest.
          </h1>
          <p className="mx-auto mt-5 max-w-[44ch] text-lg text-pretty text-muted-foreground sm:text-xl">
            Make a Telegram bot that answers the questions your group keeps asking. No code.
          </p>
          <Link href="/signin" className={buttonVariants({ size: "lg", className: "mt-8" })}>
            Connect your bot
          </Link>
          <div className="mt-14 sm:mt-16">
            <BotDemo />
          </div>
          <p className="mt-4 text-sm text-muted-foreground">
            This is a preview. You can connect a bot today, but it can’t send replies yet.
          </p>
        </section>

        <section aria-labelledby="steps" className="py-24 sm:py-32">
          <h2
            id="steps"
            className="text-3xl leading-tight font-semibold tracking-[-0.03em] sm:text-5xl"
          >
            How it works
          </h2>
          <ol className="mt-8 border-t sm:mt-12">
            {steps.map((step, index) => (
              <li
                key={step.title}
                className="grid grid-cols-[2rem_1fr] gap-y-1 border-b py-6 sm:grid-cols-[4rem_1fr_1.2fr] sm:py-8"
              >
                <span aria-hidden="true" className="text-xl text-muted-foreground tabular-nums">
                  {index + 1}
                </span>
                <h3 className="text-xl font-semibold tracking-tight">{step.title}</h3>
                <p className="col-start-2 text-lg text-pretty text-muted-foreground sm:col-start-3">
                  {step.text}
                </p>
              </li>
            ))}
          </ol>
          <Link href="/signin" className={buttonVariants({ size: "lg", className: "mt-10" })}>
            Connect your bot
          </Link>
        </section>
      </main>

      <footer className="mt-auto flex flex-wrap justify-between gap-x-6 gap-y-2 border-t py-6 text-sm text-muted-foreground">
        <p>BotForge isn’t affiliated with Telegram.</p>
        <a
          href="https://github.com/AdanKhan22/nocode-botmaker"
          className="rounded-sm underline underline-offset-4 outline-none hover:text-foreground focus-visible:ring-3 focus-visible:ring-ring"
        >
          Source code on GitHub
        </a>
      </footer>
    </div>
  );
}
