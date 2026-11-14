import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { getStripeEnvironment } from "@/lib/stripe";

export type Membership = {
  isMember: boolean;
  loading: boolean;
  plan: "yearly" | "lifetime" | null;
  periodEnd: string | null;
  cancelAtPeriodEnd: boolean;
  isAdmin: boolean;
};

/** Reads the signed in user's membership row, scoped to the current payments environment. */
export function useMembership(): Membership {
  const [state, setState] = useState<Membership>({
    isMember: false,
    loading: true,
    plan: null,
    periodEnd: null,
    cancelAtPeriodEnd: false,
    isAdmin: false,
  });

  useEffect(() => {
    let active = true;

    const load = async () => {
      const done = (next: Partial<Membership>) => {
        if (active) setState((prev) => ({ ...prev, ...next, loading: false }));
      };
      let environment: "sandbox" | "live";
      try {
        environment = getStripeEnvironment();
      } catch {
        return done({});
      }

      const { data: sessionData } = await supabase.auth.getSession();
      const userId = sessionData.session?.user.id;
      if (!userId) return done({});

      const { data: adminRow } = await supabase
        .from("user_roles")
        .select("role")
        .eq("user_id", userId)
        .eq("role", "admin")
        .maybeSingle();
      if (adminRow) return done({ isMember: true, plan: "lifetime", periodEnd: null, isAdmin: true });

      const { data } = await supabase
        .from("subscriptions")
        .select("status, current_period_end, product_id, cancel_at_period_end")
        .eq("user_id", userId)
        .eq("environment", environment)
        .order("created_at", { ascending: false })
        .limit(1)
        .maybeSingle();

      const activeStatuses = ["active", "trialing", "past_due"];
      const future = !data?.current_period_end || new Date(data.current_period_end) > new Date();
      const isMember = Boolean(data && activeStatuses.includes(data.status) && future);
      done({
        isMember,
        plan: isMember ? (data?.product_id === "slainte_lifetime" ? "lifetime" : "yearly") : null,
        periodEnd: data?.current_period_end ?? null,
        cancelAtPeriodEnd: Boolean(data?.cancel_at_period_end),
      });
    };

    void load();
    return () => {
      active = false;
    };
  }, []);

  return state;
}
