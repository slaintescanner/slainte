import { createFileRoute } from "@tanstack/react-router";
import { z } from "zod/v4";

import { apiDelete, apiError, apiGet, apiHandlers } from "@/lib/api-route";

// The signed-in person's Sláinte+ standing, and removal of their own account.
export const Route = createFileRoute("/api/public/app/me")({
  server: {
    handlers: apiHandlers(
      apiGet({
        name: "getMe",
        output: z.object({
          isMember: z.boolean(),
          isAdmin: z.boolean(),
          plan: z.enum(["yearly", "lifetime"]).nullable(),
          periodEnd: z.string().nullable(),
          cancelAtPeriodEnd: z.boolean(),
          /** Whether the walk map is open to this person yet. */
          walkMap: z.boolean(),
        }),
        handler: async ({ supabase, userId }) => {
          const { membershipFor } = await import("@/services/membership.server");
          const { walkMapOpenFor } = await import("@/services/walks.server");
          const membership = await membershipFor(supabase, userId);
          return { ...membership, walkMap: walkMapOpenFor(membership) };
        },
      }),
      apiDelete({
        name: "deleteMyAccount",
        output: z.object({ ok: z.boolean() }),
        handler: async ({ supabase, userId }) => {
          const { membershipFor } = await import("@/services/membership.server");
          const membership = await membershipFor(supabase, userId);
          // Removing the account would not stop the yearly payment, so that comes first.
          if (membership.renews) throw apiError(409, "Cancel your yearly membership first");
          const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
          // The calculator details are tied to the account by id only, so they go with it.
          const { error: targetsError } = await supabase.from("member_targets").delete().eq("user_id", userId);
          if (targetsError) throw targetsError;
          // Recorded walks show where a person lives and goes, so they go with the account.
          const { error: walksError } = await supabase.from("walks").delete().eq("user_id", userId);
          if (walksError) throw walksError;
          // A label they sent for a shop page stays for other shoppers, with no trace of who sent it.
          const { error: labelsError } = await supabaseAdmin
            .from("shop_page_labels")
            .update({ submitted_by: null })
            .eq("submitted_by", userId);
          if (labelsError) throw labelsError;
          const { error } = await supabaseAdmin.auth.admin.deleteUser(userId);
          if (error) throw error;
          return { ok: true };
        },
      }),
    ),
  },
});
