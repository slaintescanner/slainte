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
          const { walkMapOpen } = await import("@/services/walks.server");
          const membership = await membershipFor(supabase, userId);
          return { ...membership, walkMap: await walkMapOpen(supabase, userId, membership) };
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
          // Recorded walks show where a person lives and goes, so they go with the account, pictures first:
          // deleting the walks also deletes the only record of where the pictures are.
          const { PHOTO_BUCKET } = await import("@/services/walks.server");
          for (;;) {
            const photos = await supabaseAdmin.from("walk_photos").select("id, path").eq("user_id", userId).order("id").limit(500);
            if (photos.error) throw photos.error;
            if (photos.data.length === 0) break;
            const gone = await supabaseAdmin.storage.from(PHOTO_BUCKET).remove(photos.data.map((p) => p.path));
            if (gone.error) throw gone.error;
            const rows = await supabaseAdmin.from("walk_photos").delete().in("id", photos.data.map((p) => p.id));
            if (rows.error) throw rows.error;
          }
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
