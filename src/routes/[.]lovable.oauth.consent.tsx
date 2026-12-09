import { createFileRoute, redirect, type ErrorComponentProps } from "@tanstack/react-router";
import { useState } from "react";
import { Loader2 } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { SláinteLogo } from "@/components/nura/logo";
import { Button } from "@/components/ui/button";

const title = "Connect an app to Sláinte";
const description = "Approve or cancel an app's request to use Sláinte as you.";

export const Route = createFileRoute("/.lovable/oauth/consent")({
  ssr: false,
  validateSearch: (search: Record<string, unknown>) => ({
    authorization_id:
      typeof search["authorization_id"] === "string" ? search["authorization_id"] : "",
  }),
  beforeLoad: async ({ search, location }) => {
    if (!search.authorization_id) throw new Error("This connection request is missing its authorization ID.");
    const { data } = await supabase.auth.getSession();
    const next = location.pathname + location.searchStr;
    if (!data.session) throw redirect({ to: "/auth", search: { redirect: next } });
  },
  loader: async ({ location }) => {
    const authorizationId = new URLSearchParams(location.searchStr).get("authorization_id");
    if (!authorizationId) throw new Error("This connection request is missing its authorization ID.");
    const { data, error } = await supabase.auth.oauth.getAuthorizationDetails(authorizationId);
    if (error) throw error;
    if (!data) throw new Error("The authorization server returned no details.");
    if ("redirect_url" in data) throw redirect({ href: data.redirect_url });
    return data;
  },
  head: () => ({
    meta: [
      { title: `${title} | Sláinte` },
      { name: "description", content: description },
      { property: "og:title", content: title },
      { property: "og:description", content: description },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
      { name: "robots", content: "noindex" },
    ],
  }),
  component: ConsentPage,
  errorComponent: ConsentError,
});

function ConsentError({ error }: ErrorComponentProps) {
  return (
    <main className="flex min-h-screen items-center justify-center bg-background px-5 py-16">
      <section className="w-full max-w-md rounded-3xl border border-border bg-card p-7 text-center shadow-sm">
        <SláinteLogo className="justify-center" />
        <h1 className="pt-7 text-2xl font-bold tracking-tight">This connection could not be loaded</h1>
        <p className="pt-3 text-sm leading-relaxed text-muted-foreground" role="alert">
          {(error instanceof Error ? error.message : String(error)) || "The request may have expired. Ask the connected app to try again."}
        </p>
      </section>
    </main>
  );
}

function scopeLabel(scope: string): string {
  if (scope === "openid") return "Confirm your Sláinte account identity";
  if (scope === "email") return "Share your email address";
  if (scope === "profile") return "Share your basic profile";
  return `Additional permission requested: ${scope}`;
}

function ConsentPage() {
  const details = Route.useLoaderData();
  const { authorization_id } = Route.useSearch();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  if (!details) return null;
  const clientName = details.client.name || "This app";
  const scopes = details.scope.split(/\s+/).filter(Boolean);

  async function decide(approve: boolean) {
    setBusy(true);
    setError(null);
    const { data, error: decisionError } = approve
      ? await supabase.auth.oauth.approveAuthorization(authorization_id, { skipBrowserRedirect: true })
      : await supabase.auth.oauth.denyAuthorization(authorization_id, { skipBrowserRedirect: true });
    if (decisionError) {
      setBusy(false);
      setError(decisionError.message);
      return;
    }
    if (!data?.redirect_url) {
      setBusy(false);
      setError("The authorization server did not return a way back to the app.");
      return;
    }
    window.location.assign(data.redirect_url);
  }

  return (
    <main className="flex min-h-screen items-center justify-center bg-background px-5 py-12">
      <section className="w-full max-w-lg rounded-3xl border border-border bg-card p-6 shadow-sm sm:p-8">
        <SláinteLogo />
        <div className="pt-8">
          <p className="text-xs font-bold uppercase tracking-[0.18em] text-muted-foreground">Connection request</p>
          <h1 className="pt-2 text-2xl font-bold tracking-tight sm:text-3xl">Connect {clientName} to Sláinte</h1>
          <p className="pt-3 text-base leading-relaxed text-muted-foreground">
            This lets {clientName} use Sláinte as you while you are connected.
          </p>
        </div>

        <dl className="mt-6 space-y-3 rounded-2xl bg-muted p-4 text-sm">
          <div>
            <dt className="font-bold">Signed in as</dt>
            <dd className="pt-0.5 break-words text-muted-foreground">{details.user.email}</dd>
          </div>
          <div>
            <dt className="font-bold">App return address</dt>
            <dd className="pt-0.5 break-all text-muted-foreground">{details.redirect_uri}</dd>
          </div>
        </dl>

        <div className="pt-6">
          <h2 className="text-sm font-bold">What it can do</h2>
          <ul className="mt-3 list-disc space-y-2 pl-5 text-sm leading-relaxed text-muted-foreground">
            <li>Look up product ingredients, nutrition and Sláinte Scores</li>
            <li>Search the product catalogue</li>
            <li>Read your own scan history</li>
            {scopes.map((scope) => <li key={scope}>{scopeLabel(scope)}</li>)}
          </ul>
          <p className="pt-4 text-sm leading-relaxed text-muted-foreground">
            It cannot change your scans or account. Your existing permissions still decide what it can read.
          </p>
        </div>

        {error ? <p className="pt-5 text-sm font-semibold text-destructive" role="alert">{error}</p> : null}

        <div className="mt-7 flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
          <Button variant="outline" className="h-12 rounded-full px-6 font-bold" disabled={busy} onClick={() => void decide(false)}>
            Cancel connection
          </Button>
          <Button className="h-12 rounded-full px-6 font-bold" disabled={busy} onClick={() => void decide(true)}>
            {busy ? <Loader2 className="animate-spin" aria-hidden="true" /> : null}
            {busy ? "Connecting..." : "Approve connection"}
          </Button>
        </div>
      </section>
    </main>
  );
}
