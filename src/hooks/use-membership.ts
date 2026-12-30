import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { getStripeEnvironment } from "@/lib/stripe";
import { summariseMembership } from "@/services/entitlement";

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
        .select("status, current_period_end, product_id, cancel_at_period_end, environment, store")
        .eq("user_id", userId)
        .order("created_at", { ascending: false });

      // The same rule the server applies before it sends any member data.
      const m = summariseMembership(false, data ?? [], environment);
      done({ isMember: m.isMember, plan: m.plan, periodEnd: m.periodEnd, cancelAtPeriodEnd: m.cancelAtPeriodEnd });
    };

    void load();
    return () => {
      active = false;
    };
  }, []);

  return state;
}
