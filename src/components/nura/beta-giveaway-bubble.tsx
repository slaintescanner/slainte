import { useEffect, useState } from "react";
import { Link } from "@tanstack/react-router";
import { X } from "lucide-react";
import { useSession } from "@/hooks/use-session";

const DISMISS_KEY = "slainte-beta-giveaway-dismissed-v2";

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
    <div className="fixed inset-x-3 bottom-3 z-50 sm:left-auto sm:right-5 sm:w-72">
      <div className="relative rounded-2xl border border-border/70 bg-card py-3 pl-4 pr-10 shadow-lift">
        <button
          type="button"
          onClick={close}
          aria-label="Dismiss giveaway"
          className="absolute right-2 top-1/2 flex h-6 w-6 -translate-y-1/2 items-center justify-center rounded-full text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
        >
          <X className="h-3.5 w-3.5" />
        </button>
        <Link to="/auth" className="flex items-center justify-between gap-3">
          <span className="min-w-0">
            <span className="block text-sm font-extrabold leading-tight text-primary">
              €100 One4all up for grabs
            </span>
            <span className="mt-0.5 block text-xs font-semibold text-muted-foreground">
              Join the Sláinte beta 🎁
            </span>
          </span>
          <span className="inline-flex h-9 shrink-0 items-center rounded-full bg-primary px-4 text-xs font-bold text-primary-foreground">
            Sign up free
          </span>
        </Link>
      </div>
    </div>
  );
}
