import { supabase } from "@/integrations/supabase/client";

// The app's post-sign-in home. Marketing pages stay on tryslainte.com; after
// signing in, users land on the dashboard subdomain.
export const DASHBOARD_ORIGIN = "https://dashboard.tryslainte.com";

const MARKETING_HOSTS = new Set(["tryslainte.com", "www.tryslainte.com"]);

export function onMarketingOrigin(): boolean {
  if (typeof window === "undefined") return false;
  return MARKETING_HOSTS.has(window.location.hostname);
}

let reachability: Promise<boolean> | null = null;

// True once dashboard.tryslainte.com serves the app itself.
// Cached for the lifetime of the page; no-cors keeps the app's data away from it.
// `redirect: "manual"` matters: while tryslainte.com is the primary domain the
// dashboard host 302s everything back to it, which would strip the session
// handoff from the URL fragment and leave the user signed out. An opaque
// redirect therefore counts as "not live" and sign-in stays on this origin.
export function dashboardOriginLive(): Promise<boolean> {
  if (!reachability) {
    reachability = (async () => {
      try {
        const res = await fetch(`${DASHBOARD_ORIGIN}/robots.txt`, {
          mode: "no-cors",
          redirect: "manual",
          cache: "no-store",
          signal: AbortSignal.timeout(3000),
        });
        return res.type !== "opaqueredirect";
      } catch {
        return false;
      }
    })();
  }
  return reachability;
}

// Build a callback URL on the dashboard origin that carries the freshly
// created session, the same way Supabase's own OAuth round trip does.
// Tokens travel in the URL fragment, so they are never sent to any server.
export async function dashboardCallbackUrl(nextPath: string): Promise<string> {
  const { data } = await supabase.auth.getSession();
  const session = data.session;
  const query = new URLSearchParams({ next: nextPath });
  let url = `${DASHBOARD_ORIGIN}/auth/callback?${query.toString()}`;
  if (session) {
    const fragment = new URLSearchParams({
      access_token: session.access_token,
      refresh_token: session.refresh_token,
      expires_in: String(session.expires_in ?? 3600),
      token_type: "bearer",
    });
    url += `#${fragment.toString()}`;
  }
  return url;
}

// Where to send someone right after sign-in. On the marketing domain the
// default destination is the dashboard subdomain (with a session handoff);
// deep links back to a specific page stay on the current origin.
export async function resolvePostSignIn(
  nextPath: string | undefined,
): Promise<{ to: string; externalUrl?: string }> {
  const target = nextPath && nextPath.startsWith("/") && !nextPath.startsWith("//") ? nextPath : "/dashboard";
  if (!onMarketingOrigin() || target !== "/dashboard") {
    return { to: target };
  }
  if (!(await dashboardOriginLive())) {
    return { to: target };
  }
  return { to: target, externalUrl: await dashboardCallbackUrl(target) };
}

// redirect_uri / emailRedirectTo for flows that finish later (Google OAuth,
// email confirmation): use the dashboard subdomain when it is live, otherwise
// stay on the current origin so the flow never breaks.
export async function authRedirectUri(nextPath: string): Promise<string> {
  const query = `?next=${encodeURIComponent(nextPath)}`;
  if (onMarketingOrigin() && (await dashboardOriginLive())) {
    return `${DASHBOARD_ORIGIN}/auth/callback${query}`;
  }
  return `${window.location.origin}/auth/callback${query}`;
}
