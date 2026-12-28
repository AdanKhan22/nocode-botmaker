import Link from "next/link";
import { buttonVariants } from "@/components/ui/button";

// Temporary landing page. Replaced with the real marketing page in phase 7.
export default function Home() {
  return (
    <main className="mx-auto flex w-full max-w-2xl flex-1 flex-col justify-center gap-6 px-6 py-24">
      <p className="text-sm font-medium text-muted-foreground">BotForge</p>
      <h1 className="text-4xl font-semibold tracking-tight text-balance sm:text-5xl">
        Build Telegram bots on a visual canvas.
      </h1>
      <p className="text-lg text-pretty text-muted-foreground">
        Connect a bot from BotFather, design its replies as a flow, publish, and BotForge runs it
        for you.
      </p>
      <div>
        <Link href="/signin" className={buttonVariants({ size: "lg" })}>
          Sign in
        </Link>
      </div>
    </main>
  );
}
