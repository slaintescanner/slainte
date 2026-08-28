import { Link, useNavigate } from "@tanstack/react-router";
import { useQueryClient } from "@tanstack/react-query";
import { NuraLogo } from "./logo";
import { useWaitlist } from "./waitlist-context";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { useSession } from "@/hooks/use-session";
import { supabase } from "@/integrations/supabase/client";

export function Header() {
  const { openWaitlist } = useWaitlist();
  const { user, loading } = useSession();
  const navigate = useNavigate();
  const queryClient = useQueryClient();

  async function handleSignOut() {
    await queryClient.cancelQueries();
    queryClient.clear();
    await supabase.auth.signOut();
    void navigate({ to: "/auth", replace: true });
  }

  return (
    <header className="sticky top-0 z-40 border-b border-border/70 bg-background/85 backdrop-blur-md">
      <div className="mx-auto flex w-full max-w-6xl items-center justify-between px-5 py-3 sm:px-8">
        <Link to="/" aria-label="Nura home">
          <NuraLogo markClassName="h-8 w-8" wordClassName="text-xl sm:text-2xl" />
        </Link>

        <div className="flex items-center gap-3 sm:gap-4">
          {user ? (
            <>
              <Link
                to="/scan"
                className="hidden text-sm font-bold text-foreground underline-offset-8 hover:underline sm:inline"
              >
                Scan
              </Link>
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <Button
                    variant="outline"
                    className="h-10 rounded-full px-4 text-sm font-bold sm:h-10 sm:px-5"
                  >
                    Account
                  </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end" className="min-w-48">
                  <DropdownMenuItem asChild className="text-sm font-semibold">
                    <Link to="/dashboard">Dashboard</Link>
                  </DropdownMenuItem>
                  <DropdownMenuItem asChild className="text-sm font-semibold">
                    <Link to="/history">History</Link>
                  </DropdownMenuItem>
                  <DropdownMenuItem onSelect={handleSignOut} className="text-sm font-semibold">
                    Sign out
                  </DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>
            </>
          ) : (
            <>
              <button
                type="button"
                onClick={openWaitlist}
                className="hidden text-sm font-semibold text-muted-foreground underline-offset-8 hover:underline sm:inline"
              >
                Join the waitlist
              </button>
              <Button
                asChild
                size="sm"
                className="h-10 rounded-full px-4 text-sm font-bold"
                disabled={loading}
              >
                <Link to="/auth">Sign in</Link>
              </Button>
            </>
          )}
        </div>
      </div>
    </header>
  );
}
