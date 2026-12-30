import type { SupabaseClient } from "@supabase/supabase-js";
import type { Database } from "@/integrations/supabase/types";
import { type PaymentsEnv, paymentsEnvironment } from "@/lib/payments-env";
import { type MembershipSummary, lifetimePlacesLeft, summariseMembership } from "./entitlement";

export type { MembershipSummary };

/**
 * One person's Sláinte+ standing, by the shared rule in entitlement.ts: admins, and live purchases
 * made in this build's payments world. `db` reads their own rows.
 */
export async function membershipFor(
  db: SupabaseClient<Database>,
  userId: string,
  env: PaymentsEnv = paymentsEnvironment(),
): Promise<MembershipSummary> {
  const [role, subs] = await Promise.all([
    db.from("user_roles").select("role").eq("user_id", userId).eq("role", "admin").maybeSingle(),
    db
      .from("subscriptions")
      .select("status, current_period_end, product_id, cancel_at_period_end, environment, store, created_at")
      .eq("user_id", userId)
      .order("created_at", { ascending: false }),
  ]);
  // A failed read must never look like "nothing to cancel".
  if (role.error || subs.error) throw new Error("Could not read membership");
  return summariseMembership(!!role.data, subs.data ?? [], env);
}

/** Paid lifetime places still open in the launch offer. Reads with server credentials, so call it only on the server. */
export async function lifetimePlacesOpen(env: PaymentsEnv = paymentsEnvironment()): Promise<number> {
  const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
  const { count, error } = await supabaseAdmin
    .from("subscriptions")
    .select("id", { count: "exact", head: true })
    .eq("product_id", "slainte_lifetime")
    .eq("environment", env)
    .eq("status", "active")
    .neq("price_id", "comp_gift");
  if (error) throw new Error("Could not read the launch offer");
  return lifetimePlacesLeft(count ?? 0);
}
