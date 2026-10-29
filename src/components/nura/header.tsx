import { Link, useNavigate } from "@tanstack/react-router";
import { useQueryClient } from "@tanstack/react-query";
import { SláinteLogo } from "./logo";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { useSession } from "@/hooks/use-session";
import { useMembership } from "@/hooks/use-membership";
import { supabase } from "@/integrations/supabase/client";

export function Header() {
  const { user, loading } = useSession();
  const navigate = useNavigate();
  const { isMember } = useMembership();
  const queryClient = useQueryClient();

  async function handleSignOut() {
    await queryClient.cancelQueries();
    queryClient.clear();
    await supabase.auth.signOut();
    void navigate({ to: "/auth", replace: true });
  }

  return (
    <header className="sticky top-0 z-40 border-b border-border/70 bg-background/85 backdrop-blur-md">
      <div className="mx-auto flex w-full max-w-6xl flex-wrap items-center justify-between gap-y-2 px-3 py-3 sm:px-8">
        <div className="flex items-center gap-2 sm:gap-4">
          <Link to="/" aria-label="Sláinte home">
            <SláinteLogo markClassName="h-8 w-8" wordClassName="text-xl sm:text-2xl" />
          </Link>

          {user ? (
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button
                  variant="outline"
                  className="h-10 rounded-full px-3 text-sm font-bold sm:h-10 sm:px-5"
                >
                  Account
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="start" className="min-w-48">
                <DropdownMenuItem asChild className="text-sm font-semibold">
                  <Link to="/dashboard">Dashboard</Link>
                </DropdownMenuItem>
                <DropdownMenuItem asChild className="text-sm font-semibold">
                  <Link to="/history">History</Link>
                </DropdownMenuItem>
                <DropdownMenuItem asChild className="text-sm font-semibold">
                  {isMember ? <Link to="/plus">Sláinte+</Link> : <Link to="/premium">Become a member</Link>}
                </DropdownMenuItem>
                <DropdownMenuItem onSelect={handleSignOut} className="text-sm font-semibold">
                  Sign out
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          ) : null}
        </div>

        <div className="flex items-center gap-2 sm:gap-4">
          <Button
            asChild
            variant="ghost"
            size="sm"
            className="h-10 rounded-full px-3 text-sm font-bold"
          >
            <Link to="/media">Journal</Link>
          </Button>
          {user ? (
            <>
              <Link
                to="/how-to-use"
                className="hidden text-sm font-bold text-foreground underline-offset-8 hover:underline sm:inline"
              >
                How to use
              </Link>
              <Link
                to="/story"
                className="hidden text-sm font-bold text-foreground underline-offset-8 hover:underline sm:inline"
              >
                Our Story
              </Link>
            </>
          ) : (
            <Button
              asChild
              size="sm"
              className="h-10 rounded-full px-4 text-sm font-bold"
              disabled={loading}
            >
              <Link to="/auth">Sign in</Link>
            </Button>
          )}
        </div>
      </div>
    </header>
  );
}
