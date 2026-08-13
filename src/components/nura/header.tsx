import { Link } from "@tanstack/react-router";
import { NuraLogo } from "./logo";
import { useWaitlist } from "./waitlist-context";
import { Button } from "@/components/ui/button";

export function Header() {
  const { openWaitlist } = useWaitlist();

  return (
    <header className="sticky top-0 z-40 border-b border-border/70 bg-background/85 backdrop-blur-md">
      <div className="mx-auto flex w-full max-w-6xl items-center justify-between px-5 py-4 sm:px-8">
        <Link to="/" aria-label="Nura home">
          <NuraLogo markClassName="h-10 w-10" wordClassName="text-3xl sm:text-4xl" />
        </Link>
        <div className="flex items-center gap-4 sm:gap-6">
          <span className="hidden text-xl font-semibold text-muted-foreground sm:inline">
            Coming soon
          </span>
          <Button onClick={openWaitlist} className="h-12 rounded-full px-6 text-lg font-bold sm:h-14 sm:px-8 sm:text-xl">
            <span className="hidden sm:inline">Join the waitlist</span>
            <span className="sm:hidden">Join</span>
          </Button>
        </div>
      </div>
    </header>
  );
}
