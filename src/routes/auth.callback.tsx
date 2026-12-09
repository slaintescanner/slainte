import { useEffect } from "react";
import { createFileRoute, useNavigate, useSearch } from "@tanstack/react-router";
import { z } from "zod";
import { useSession } from "@/hooks/use-session";
import { oauthReturnPath } from "@/lib/oauth-return-path";
import { AppleMark } from "@/components/nura/logo";

const searchSchema = z.object({
  next: z.string().optional(),
});

export const Route = createFileRoute("/auth/callback")({
  ssr: false,
  validateSearch: searchSchema,
  head: () => ({
    meta: [
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
      { title: "Signing you in | Sláinte" },
      { name: "description", content: "Completing your Sláinte sign in." },
      { property: "og:title", content: "Signing you in" },
      { property: "og:description", content: "Completing your Sláinte sign in." },
      { name: "robots", content: "noindex" },
    ],
  }),
  component: AuthCallbackPage,
});

function safePath(value: string | undefined): string {
  if (value === undefined) return "/dashboard";
  const validated = oauthReturnPath(value);
  return validated === "/" && value !== "/" ? "/dashboard" : validated;
}

function AuthCallbackPage() {
  const navigate = useNavigate();
  const search = useSearch({ from: "/auth/callback" });
  const { user, loading } = useSession();

  useEffect(() => {
    if (loading) return;
    if (user) {
      void navigate({ to: safePath(search.next), replace: true });
      return;
    }
    const timer = window.setTimeout(() => {
      void navigate({ to: "/auth", replace: true });
    }, 2500);
    return () => window.clearTimeout(timer);
  }, [loading, user, navigate, search.next]);

  return (
    <main className="flex min-h-screen flex-col items-center justify-center gap-4 bg-background px-5">
      <AppleMark className="h-12 w-12 animate-pulse" />
      <p className="text-sm text-muted-foreground">Signing you in...</p>
    </main>
  );
}
