import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { getStripeEnvironment } from "@/lib/stripe";

type Membership = { isMember: boolean; loading: boolean };

/** Reads the signed in user's membership row, scoped to the current payments environment. */
export function useMembership(): Membership {
  const [isMember, setIsMember] = useState(false);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;

    const load = async () => {
      let environment: "sandbox" | "live";
      try {
        environment = getStripeEnvironment();
      } catch {
        if (active) setLoading(false);
        return;
      }

      const { data: userData } = await supabase.auth.getUser();
      const userId = userData.user?.id;
      if (!userId) {
        if (active) setLoading(false);
        return;
      }

      const { data } = await supabase
        .from("subscriptions")
        .select("status, current_period_end")
        .eq("user_id", userId)
        .eq("environment", environment)
        .order("created_at", { ascending: false })
        .limit(1)
        .maybeSingle();

      if (!active) return;
      const active_statuses = ["active", "trialing", "past_due"];
      const future = !data?.current_period_end || new Date(data.current_period_end) > new Date();
      setIsMember(Boolean(data && active_statuses.includes(data.status) && future));
      setLoading(false);
    };

    void load();
    return () => {
      active = false;
    };
  }, []);

  return { isMember, loading };
}
