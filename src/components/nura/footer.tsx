import { Link } from "@tanstack/react-router";
import { NuraLogo } from "./logo";

export function Footer() {
  return (
    <footer className="border-t border-border bg-background px-5 py-12 sm:px-8">
      <div className="mx-auto flex w-full max-w-6xl flex-col gap-8 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <NuraLogo />
          <p className="mt-3 text-sm font-semibold text-muted-foreground">Know what's inside.</p>
        </div>
        <div className="flex flex-col gap-4 sm:items-end">
          <nav className="flex gap-6 text-sm font-bold text-primary">
            <Link to="/privacy" className="transition-colors hover:text-accent-foreground">
              Privacy
            </Link>
            <Link to="/terms" className="transition-colors hover:text-accent-foreground">
              Terms
            </Link>
            <a
              href="mailto:hello@nura.app"
              className="transition-colors hover:text-accent-foreground"
            >
              Contact
            </a>
          </nav>
          <p className="text-xs font-semibold text-muted-foreground">&copy; 2026 Nura</p>
        </div>
      </div>
    </footer>
  );
}
