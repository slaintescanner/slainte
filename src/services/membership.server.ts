import type { SupabaseClient } from "@supabase/supabase-js";
import type { Database } from "@/integrations/supabase/types";

export type MembershipSummary = {
  isMember: boolean;
  isAdmin: boolean;
  plan: "yearly" | "lifetime" | null;
  periodEnd: string | null;
  cancelAtPeriodEnd: boolean;
  /** A paid plan that will charge again unless it is cancelled. */
  renews: boolean;
};

/**
 * One person's Sláinte+ standing, on the same rule as isMemberOrAdmin: admins,
 * live purchases, and cancelled ones with time left. `db` reads their own rows.
 */
export async function membershipFor(db: SupabaseClient<Database>, userId: string): Promise<MembershipSummary> {
  const [role, subs] = await Promise.all([
    db.from("user_roles").select("role").eq("user_id", userId).eq("role", "admin").maybeSingle(),
    db
      .from("subscriptions")
      .select("status, current_period_end, product_id, cancel_at_period_end, created_at")
      .eq("user_id", userId)
      .order("created_at", { ascending: false }),
  ]);
  // A failed read must never look like "nothing to cancel".
  if (role.error || subs.error) throw new Error("Could not read membership");
  const now = Date.now();
  const future = (end: string | null) => !end || new Date(end).getTime() > now;
  type Row = NonNullable<typeof subs.data>[number];
  const isLive = (s: Row) =>
    (["active", "trialing", "past_due"].includes(s.status) && future(s.current_period_end)) ||
    (s.status === "canceled" && !!s.current_period_end && future(s.current_period_end));
  const rows = subs.data ?? [];
  const live = rows.find(isLive);
  // Any live yearly plan still set to charge counts, even beside a newer lifetime purchase.
  const renews = rows.some(
    (s) => isLive(s) && s.product_id !== "slainte_lifetime" && !s.cancel_at_period_end && s.status !== "canceled",
  );
  if (role.data) {
    return { isMember: true, isAdmin: true, plan: "lifetime", periodEnd: null, cancelAtPeriodEnd: false, renews };
  }
  if (!live) return { isMember: false, isAdmin: false, plan: null, periodEnd: null, cancelAtPeriodEnd: false, renews: false };
  const lifetime = live.product_id === "slainte_lifetime";
  const ending = live.cancel_at_period_end || live.status === "canceled";
  return {
    isMember: true,
    isAdmin: false,
    plan: lifetime ? "lifetime" : "yearly",
    periodEnd: lifetime ? null : live.current_period_end,
    cancelAtPeriodEnd: ending,
    renews,
  };
}
