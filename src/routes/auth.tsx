import { useEffect, useRef, useState } from "react";
import { createFileRoute, Link, useNavigate, useSearch } from "@tanstack/react-router";
import { z } from "zod";
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";
import { lovable } from "@/integrations/lovable";
import { resolvePostSignIn, authRedirectUri } from "@/lib/app-origin";
import { oauthReturnPath } from "@/lib/oauth-return-path";
import { SláinteLogo } from "@/components/nura/logo";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useSession } from "@/hooks/use-session";

const title = "Create your Sláinte account";
const description =
  "Sign in to Sláinte to scan food and supplements and keep a history of everything you scan.";

const searchSchema = z.object({
  redirect: z.string().optional(),
});

export const Route = createFileRoute("/auth")({
  validateSearch: searchSchema,
  head: () => ({
    meta: [
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
      { title: `${title} | Sláinte` },
      { name: "description", content: description },
      { property: "og:title", content: title },
      { property: "og:description", content: description },
      { name: "robots", content: "noindex" },
    ],
  }),
  component: AuthPage,
});

type Mode = "signup" | "signin" | "forgot";

function safePath(value: string | undefined): string {
  if (value === undefined) return "/dashboard";
  const validated = oauthReturnPath(value);
  return validated === "/" && value !== "/" ? "/dashboard" : validated;
}

function AuthPage() {
  const navigate = useNavigate();
  const search = useSearch({ from: "/auth" });
  const { user, loading } = useSession();
  const [mode, setMode] = useState<Mode>("signup");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [busy, setBusy] = useState(false);
  const [confirmSent, setConfirmSent] = useState(false);
  const bounced = useRef(false);

  const destination = safePath(search.redirect);

  function goTo(dest: { to: string; externalUrl?: string }) {
    if (dest.externalUrl) {
      window.location.href = dest.externalUrl;
      return;
    }
    void navigate({ to: dest.to, replace: true });
  }

  // Already signed in: continue to the destination (dashboard subdomain on
  // the marketing site, the page they came from when deep-linked).
  useEffect(() => {
    if (loading || !user || bounced.current) return;
    bounced.current = true;
    void resolvePostSignIn(destination).then(goTo);
  }, [loading, user, destination, navigate]);

  async function handleGoogle() {
    setBusy(true);
    try {
      const redirectUri = await authRedirectUri(destination);
      await lovable.auth.signInWithOAuth("google", { redirect_uri: redirectUri });
    } catch {
      toast.error("Google sign in did not complete. Please try again.");
    } finally {
      setBusy(false);
    }
  }

  async function handleSubmit(event: React.FormEvent) {
    event.preventDefault();
    setBusy(true);
    try {
      if (mode === "forgot") {
        const { error } = await supabase.auth.resetPasswordForEmail(email.trim(), {
          redirectTo: `${window.location.origin}/reset-password`,
        });
        if (error) throw error;
        toast.success("Check your email for a reset link.");
        setMode("signin");
        return;
      }

      if (mode === "signup") {
        const emailRedirectTo = await authRedirectUri(destination);
        const { data, error } = await supabase.auth.signUp({
          email: email.trim(),
          password,
          options: { emailRedirectTo },
        });
        if (error) throw error;
        if (!data.session) {
          setConfirmSent(true);
          return;
        }
        goTo(await resolvePostSignIn(destination));
        return;
      }

      // This handler navigates itself; stop the signed-in effect doing it twice.
      bounced.current = true;
      const { error } = await supabase.auth.signInWithPassword({
        email: email.trim(),
        password,
      });
      if (error) {
        bounced.current = false;
        throw error;
      }
      goTo(await resolvePostSignIn(destination));
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Something went wrong.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <main className="flex min-h-screen flex-col items-center justify-center bg-background px-5 py-16">
      <Link to="/" aria-label="Sláinte home" className="mb-10">
        <SláinteLogo markClassName="h-10 w-10" wordClassName="text-2xl" />
      </Link>

      <div className="w-full max-w-md space-y-6 text-center">
        {confirmSent ? (
          <>
            <h1 className="text-2xl font-bold tracking-tight sm:text-3xl">Check your email</h1>
            <p className="text-base text-muted-foreground">
              We sent a confirmation link to {email}. Open it to finish creating your account.
            </p>
            <Button
              variant="outline"
              className="h-12 w-full text-base font-bold"
              onClick={() => {
                setConfirmSent(false);
                setMode("signin");
              }}
            >
              Back to sign in
            </Button>
          </>
        ) : (
          <>
            <h1 className="text-2xl font-bold tracking-tight sm:text-3xl">
              {mode === "signup" && "Create your account"}
              {mode === "signin" && "Welcome back"}
              {mode === "forgot" && "Reset your password"}
            </h1>
            <p className="text-base text-muted-foreground">
              {mode === "forgot"
                ? "We will email you a link to set a new password."
                : "Scan products and keep every scan in one place."}
            </p>

            {mode !== "forgot" && (
              <>
                <Button
                  onClick={handleGoogle}
                  disabled={busy}
                  variant="outline"
                  className="h-12 w-full rounded-full text-base font-bold"
                >
                  Continue with Google
                </Button>
                <div className="flex items-center gap-4">
                  <span className="h-px flex-1 bg-border" />
                  <span className="text-sm font-bold uppercase tracking-[0.2em] text-muted-foreground">
                    or
                  </span>
                  <span className="h-px flex-1 bg-border" />
                </div>
              </>
            )}

            <form onSubmit={handleSubmit} className="space-y-4 text-left">
              <div className="space-y-2">
                <Label htmlFor="email" className="text-sm font-bold">
                  Email
                </Label>
                <Input
                  id="email"
                  type="email"
                  required
                  autoComplete="email"
                  value={email}
                  onChange={(event) => setEmail(event.target.value)}
                  className="h-11 text-base"
                />
              </div>

              {mode !== "forgot" && (
                <div className="space-y-2">
                  <Label htmlFor="password" className="text-sm font-bold">
                    Password
                  </Label>
                  <Input
                    id="password"
                    type="password"
                    required
                    minLength={8}
                    autoComplete={mode === "signup" ? "new-password" : "current-password"}
                    value={password}
                    onChange={(event) => setPassword(event.target.value)}
                    className="h-11 text-base"
                  />
                </div>
              )}

              <Button
                type="submit"
                disabled={busy}
                className="h-12 w-full rounded-full text-base font-bold"
              >
                {mode === "signup" && "Create account"}
                {mode === "signin" && "Sign in"}
                {mode === "forgot" && "Send reset link"}
              </Button>
            </form>

            <div className="flex flex-col items-center text-sm font-semibold">
              {mode === "signup" && (
                <button type="button" className="py-2.5 underline" onClick={() => setMode("signin")}>
                  Already have an account? Sign in
                </button>
              )}
              {mode === "signin" && (
                <>
                  <button type="button" className="py-2.5 underline" onClick={() => setMode("signup")}>
                    New to Sláinte? Create an account
                  </button>
                  <button
                    type="button"
                    className="py-2.5 text-muted-foreground underline"
                    onClick={() => setMode("forgot")}
                  >
                    Forgot your password?
                  </button>
                </>
              )}
              {mode === "forgot" && (
                <button type="button" className="py-2.5 underline" onClick={() => setMode("signin")}>
                  Back to sign in
                </button>
              )}
            </div>
          </>
        )}
      </div>
    </main>
  );
}
