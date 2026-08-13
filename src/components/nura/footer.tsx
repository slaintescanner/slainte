import { Link } from "@tanstack/react-router";
import { NuraLogo } from "./logo";

export function Footer() {
  return (
    <footer className="border-t border-border bg-background px-5 py-16 text-center sm:px-8">
      <div className="mx-auto flex w-full max-w-6xl flex-col items-center gap-8">
        <div className="flex flex-col items-center">
          <NuraLogo markClassName="h-11 w-11" wordClassName="text-3xl sm:text-4xl" />
          <p className="mt-4 text-xl font-semibold text-muted-foreground sm:text-2xl">
            Know what's inside.
          </p>
        </div>
        <nav className="flex flex-wrap justify-center gap-8 text-xl font-bold text-primary sm:text-2xl">
          <Link to="/privacy" className="transition-colors hover:text-accent-foreground">
            Privacy
          </Link>
          <Link to="/terms" className="transition-colors hover:text-accent-foreground">
            Terms
          </Link>
          <a href="mailto:hello@nura.app" className="transition-colors hover:text-accent-foreground">
            Contact
          </a>
        </nav>
        <p className="text-base font-semibold text-muted-foreground sm:text-lg">&copy; 2026 Nura</p>
      </div>
    </footer>
  );
}
