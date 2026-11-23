import { useEffect, useState } from "react";
import { Link } from "@tanstack/react-router";
import { X } from "lucide-react";
import { useSession } from "@/hooks/use-session";

const DISMISS_KEY = "slainte-beta-giveaway-dismissed";

export function BetaGiveawayBubble() {
  const { user, loading } = useSession();
  const [dismissed, setDismissed] = useState(true);

  useEffect(() => {
    try {
      setDismissed(sessionStorage.getItem(DISMISS_KEY) === "1");
    } catch {
      setDismissed(false);
    }
  }, []);

  function close() {
    setDismissed(true);
    try {
      sessionStorage.setItem(DISMISS_KEY, "1");
    } catch {
      // Private mode: dismissal simply lasts until the page reloads.
    }
  }

  if (loading || user || dismissed) return null;

  return (
    <div className="fixed inset-x-4 bottom-4 z-50 sm:left-auto sm:right-6 sm:w-80">
      <div className="relative rounded-3xl border border-border/70 bg-card p-4 pr-11 shadow-lift">
        <button
          type="button"
          onClick={close}
          aria-label="Dismiss giveaway"
          className="absolute right-3 top-3 flex h-7 w-7 items-center justify-center rounded-full text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
        >
          <X className="h-4 w-4" />
        </button>
        <Link to="/auth" className="block">
          <p className="text-base font-extrabold leading-snug text-primary">
            €100 One4all up for grabs 🎁
          </p>
          <p className="mt-1 text-sm font-semibold text-muted-foreground">
            Join the Sláinte beta
          </p>
          <span className="mt-3 inline-flex h-10 items-center rounded-full bg-primary px-5 text-sm font-bold text-primary-foreground">
            Sign up free
          </span>
        </Link>
      </div>
    </div>
  );
}
