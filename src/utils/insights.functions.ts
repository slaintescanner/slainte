import { createServerFn } from "@tanstack/react-start";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";

export type { ScanInsights } from "@/services/insights.server";
import type { ScanInsights } from "@/services/insights.server";

/** Aggregates the signed-in member's own scan history. Members only. */
export const getScanInsights = createServerFn({ method: "GET" })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }): Promise<ScanInsights> => {
    const { supabase, userId } = context;
    // Own-row reads under RLS: no security-definer calls needed.
    const [{ data: adminRow }, { data: subs }] = await Promise.all([
      supabase.from("user_roles").select("role").eq("user_id", userId).eq("role", "admin").maybeSingle(),
      supabase.from("subscriptions").select("status, current_period_end").eq("user_id", userId),
    ]);
    const now = Date.now();
    const subscribed = (subs ?? []).some(
      (s) =>
        (["active", "trialing", "past_due"].includes(s.status) &&
          (!s.current_period_end || new Date(s.current_period_end).getTime() > now)) ||
        (s.status === "canceled" && s.current_period_end && new Date(s.current_period_end).getTime() > now),
    );
    if (!adminRow && !subscribed) throw new Response("Members only", { status: 403 });

    const { scanInsightsFor } = await import("@/services/insights.server");
    return scanInsightsFor(supabase, userId);
  });
