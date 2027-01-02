import { getRequestHeader } from "@tanstack/react-start/server";

/** True when the request carries a valid sign-in, for public server functions that do more for signed-in people. */
export async function isSignedInCaller(): Promise<boolean> {
  const auth = getRequestHeader("authorization");
  const token = auth?.startsWith("Bearer ") ? auth.slice(7) : null;
  if (!token) return false;
  const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
  const { data } = await supabaseAdmin.auth.getUser(token);
  return Boolean(data.user);
}
