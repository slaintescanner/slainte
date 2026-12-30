import { createServerFn } from "@tanstack/react-start";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";

export type { ScanInsights } from "@/services/insights.server";
import type { ScanInsights } from "@/services/insights.server";

/** Aggregates the signed-in member's own scan history. Members only. */
export const getScanInsights = createServerFn({ method: "GET" })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }): Promise<ScanInsights> => {
    const { supabase, userId } = context;
    // The shared rule decides, the same as swaps and the phone app.
    const { membershipFor } = await import("@/services/membership.server");
    const { isMember } = await membershipFor(supabase, userId);
    if (!isMember) throw new Response("Members only", { status: 403 });

    const { scanInsightsFor } = await import("@/services/insights.server");
    return scanInsightsFor(supabase, userId);
  });
