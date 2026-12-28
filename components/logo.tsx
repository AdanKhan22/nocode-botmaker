import { cn } from "cn";
import Link from "next/link";

export function Logo({ href, className }: { href: "/" | "/dashboard"; className?: string }) {
  return (
    <Link
      href={href}
      className={cn(
        "-mx-2 rounded-md px-2 py-2 text-lg font-semibold tracking-tight outline-none focus-visible:ring-3 focus-visible:ring-ring",
        className,
      )}
    >
      BotForge
    </Link>
  );
}
