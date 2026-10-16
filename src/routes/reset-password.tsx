import { useState } from "react";
import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { toast } from "sonner";
import { CheckCircle2, KeyRound, ShieldCheck } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { resolvePostSignIn } from "@/lib/app-origin";
import { SláinteLogo } from "@/components/nura/logo";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

export const Route = createFileRoute("/reset-password")({
  head: () => ({
    meta: [
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
      { title: "Set a new password | Sláinte" },
      { name: "description", content: "Set a new password for your Sláinte account." },
      { property: "og:title", content: "Set a new password" },
      { property: "og:description", content: "Set a new password for your Sláinte account." },
      { name: "robots", content: "noindex" },
    ],
  }),
  component: ResetPasswordPage,
});

function ResetPasswordPage() {
  const navigate = useNavigate();
  const [password, setPassword] = useState("");
  const [busy, setBusy] = useState(false);

  async function handleSubmit(event: React.FormEvent) {
    event.preventDefault();
    setBusy(true);
    try {
      const { error } = await supabase.auth.updateUser({ password });
      if (error) throw error;
      toast.success("Your password is updated.");
      const dest = await resolvePostSignIn("/dashboard");
      if (dest.externalUrl) {
        window.location.href = dest.externalUrl;
      } else {
        void navigate({ to: dest.to, replace: true });
      }
    } catch (error) {
      toast.error(
        error instanceof Error ? error.message : "That link may have expired. Request a new one.",
      );
    } finally {
      setBusy(false);
    }
  }

  return (
    <main className="flex min-h-screen flex-col items-center justify-center bg-background px-5 py-16">
      <Link to="/" aria-label="Sláinte home" className="mb-10">
        <SláinteLogo markClassName="h-10 w-10" wordClassName="text-2xl" />
      </Link>
      <div className="w-full max-w-md rounded-[2rem] border border-border bg-card p-6 shadow-soft sm:p-8">
        <span className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-primary/10 text-primary">
          <KeyRound className="h-7 w-7" aria-hidden />
        </span>
        <p className="mt-5 text-center text-xs font-bold uppercase tracking-widest text-muted-foreground">Password reset</p>
        <h1 className="mt-2 text-center text-2xl font-extrabold tracking-tight text-primary sm:text-3xl">Pick a new password</h1>
        <p className="mt-3 text-center text-sm leading-relaxed text-muted-foreground">
          Choose something you don't use anywhere else. You'll be signed straight back in afterwards.
        </p>
        <form onSubmit={handleSubmit} className="mt-6 space-y-4 text-left">
          <div className="space-y-2">
            <Label htmlFor="password" className="text-sm font-bold">
              New password
            </Label>
            <Input
              id="password"
              type="password"
              required
              minLength={8}
              autoComplete="new-password"
              value={password}
              onChange={(event) => setPassword(event.target.value)}
              className="h-11 text-base"
            />
            <p className={`flex items-center gap-1.5 text-xs ${password.length >= 8 ? "text-primary" : "text-muted-foreground"}`}>
              <CheckCircle2 className="h-3.5 w-3.5" aria-hidden /> At least 8 characters
            </p>
          </div>
          <Button
            type="submit"
            disabled={busy}
            className="h-12 w-full rounded-full text-base font-bold"
          >
            Save password
          </Button>
        </form>
        <div className="mt-6 flex items-start gap-3 rounded-2xl bg-muted p-4 text-sm text-muted-foreground">
          <ShieldCheck className="mt-0.5 h-5 w-5 shrink-0 text-primary" aria-hidden />
          <p>Your scan history and settings stay exactly as they are.</p>
        </div>
        <p className="mt-5 text-center text-sm">
          <Link to="/auth" className="font-bold text-primary underline-offset-4 hover:underline">Back to sign in</Link>
        </p>
      </div>
    </main>
  );
}
