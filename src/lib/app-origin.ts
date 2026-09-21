// Where to send someone right after sign-in: the page they asked for,
// defaulting to the dashboard. Always stays on the current origin.
export async function resolvePostSignIn(
  nextPath: string | undefined,
): Promise<{ to: string; externalUrl?: string }> {
  const target = nextPath && nextPath.startsWith("/") && !nextPath.startsWith("//") ? nextPath : "/dashboard";
  return { to: target };
}

// redirect_uri / emailRedirectTo for flows that finish later (Google OAuth,
// email confirmation): always the current origin's auth callback.
export async function authRedirectUri(nextPath: string): Promise<string> {
  return `${window.location.origin}/auth/callback?next=${encodeURIComponent(nextPath)}`;
}
