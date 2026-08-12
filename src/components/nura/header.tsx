import { Link } from "@tanstack/react-router";
import { NuraLogo } from "./logo";
import { useWaitlist } from "./waitlist-context";
import { Button } from "@/components/ui/button";

export function Header() {
  const { openWaitlist } = useWaitlist();

  return (
    <header className="sticky top-0 z-40 border-b border-border/70 bg-background/85 backdrop-blur-md">
      <div className="mx-auto flex w-full max-w-6xl items-center justify-between px-5 py-3.5 sm:px-8">
        <Link to="/" aria-label="Nura home">
          <NuraLogo markClassName="h-8 w-8" wordClassName="text-xl sm:text-2xl" />
        </Link>
        <div className="flex items-center gap-3 sm:gap-5">
          <span className="hidden text-sm font-semibold text-muted-foreground sm:inline">
            Coming soon
          </span>
          <Button onClick={openWaitlist} size="sm" className="rounded-full px-4 font-bold">
            <span className="hidden sm:inline">Join the waitlist</span>
            <span className="sm:hidden">Join waitlist</span>
          </Button>
        </div>
      </div>
    </header>
  );
}
