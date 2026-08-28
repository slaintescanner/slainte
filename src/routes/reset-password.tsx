import { useState } from "react";
import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";
import { NuraLogo } from "@/components/nura/logo";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

export const Route = createFileRoute("/reset-password")({
  head: () => ({
    meta: [
      { title: "Set a new password | Nura" },
      { name: "description", content: "Set a new password for your Nura account." },
      { property: "og:title", content: "Set a new password" },
      { property: "og:description", content: "Set a new password for your Nura account." },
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
      void navigate({ to: "/dashboard", replace: true });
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
      <Link to="/" aria-label="Nura home" className="mb-10">
        <NuraLogo markClassName="h-14 w-14" wordClassName="text-4xl" />
      </Link>
      <div className="w-full max-w-md space-y-8 text-center">
        <h1 className="text-4xl font-bold tracking-tight sm:text-5xl">Set a new password</h1>
        <form onSubmit={handleSubmit} className="space-y-5 text-left">
          <div className="space-y-2">
            <Label htmlFor="password" className="text-lg font-bold">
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
              className="h-14 text-xl"
            />
          </div>
          <Button
            type="submit"
            disabled={busy}
            className="h-16 w-full rounded-full text-xl font-bold"
          >
            Save password
          </Button>
        </form>
      </div>
    </main>
  );
}
