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
      <div className="mx-auto flex w-full max-w-6xl items-center justify-between px-5 py-4 sm:px-8">
        <Link to="/" aria-label="Nura home">
          <NuraLogo markClassName="h-10 w-10" wordClassName="text-3xl sm:text-4xl" />
        </Link>

        <div className="flex items-center gap-3 sm:gap-5">
          {user ? (
            <>
              <Link
                to="/scan"
                className="hidden text-xl font-bold text-foreground underline-offset-8 hover:underline sm:inline"
              >
                Scan
              </Link>
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <Button
                    variant="outline"
                    className="h-12 rounded-full px-6 text-lg font-bold sm:h-14 sm:px-7 sm:text-xl"
                  >
                    Account
                  </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end" className="min-w-56">
                  <DropdownMenuItem asChild className="text-lg font-semibold">
                    <Link to="/dashboard">Dashboard</Link>
                  </DropdownMenuItem>
                  <DropdownMenuItem asChild className="text-lg font-semibold">
                    <Link to="/history">History</Link>
                  </DropdownMenuItem>
                  <DropdownMenuItem onSelect={handleSignOut} className="text-lg font-semibold">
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
                className="hidden text-xl font-semibold text-muted-foreground underline-offset-8 hover:underline sm:inline"
              >
                Join the waitlist
              </button>
              <Button
                asChild
                className="h-12 rounded-full px-6 text-lg font-bold sm:h-14 sm:px-8 sm:text-xl"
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
