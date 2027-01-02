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
          /** Whether the recipe library is open to this person yet; the recipe book itself is open to every member. */
          recipeLibrary: z.boolean().optional(),
        }),
        handler: async ({ supabase, userId }) => {
          const { membershipFor } = await import("@/services/membership.server");
          const { walkMapOpen } = await import("@/services/walks.server");
          const { mayBrowseRecipes } = await import("@/services/recipeLibrary/library");
          const membership = await membershipFor(supabase, userId);
          return { ...membership, walkMap: await walkMapOpen(supabase, userId, membership), recipeLibrary: mayBrowseRecipes(membership) };
        },
      }),
      apiDelete({
        name: "deleteMyAccount",
        output: z.object({ ok: z.boolean() }),
        handler: async ({ supabase, userId }) => {
          const { membershipFor } = await import("@/services/membership.server");
          // Removing the account would not stop the yearly payment, so that comes first. Checked in both
          // payment worlds, whichever one this build belongs to, so a plan that charges is never missed.
          const [live, test] = await Promise.all([membershipFor(supabase, userId, "live"), membershipFor(supabase, userId, "sandbox")]);
          if (live.renews || test.renews) throw apiError(409, "Cancel your yearly membership first");
          const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
          // The calculator details are tied to the account by id only, so they go with it.
          const { error: targetsError } = await supabase.from("member_targets").delete().eq("user_id", userId);
          if (targetsError) throw targetsError;
          // Their AI processing switches are about them alone, so they go too.
          const { error: consentError } = await supabase.from("ai_consents").delete().eq("user_id", userId);
          if (consentError) throw consentError;
          // Planned and finished workouts are the person's own record, so they go too.
          const { error: trainingError } = await supabase.from("workout_entries").delete().eq("user_id", userId);
          if (trainingError) throw trainingError;
          // The recipes they kept are their own record, so they go too.
          const { error: recipesError } = await supabase.from("saved_recipes").delete().eq("user_id", userId);
          if (recipesError) throw recipesError;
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
          // Chats with the assistant and what it remembered are theirs alone, so they go too.
          const chat = await supabaseAdmin.from("assistant_messages").delete().eq("user_id", userId);
          if (chat.error) throw chat.error;
          const facts = await supabaseAdmin.from("assistant_memories").delete().eq("user_id", userId);
          if (facts.error) throw facts.error;
          const dayNotes = await supabaseAdmin.from("assistant_day_notes").delete().eq("user_id", userId);
          if (dayNotes.error) throw dayNotes.error;
          // Saved conversations: their messages and day notes first, then the conversations themselves.
          const threadLines = await supabaseAdmin.from("assistant_conversation_messages").delete().eq("user_id", userId);
          if (threadLines.error) throw threadLines.error;
          const threadNotes = await supabaseAdmin.from("assistant_conversation_day_notes").delete().eq("user_id", userId);
          if (threadNotes.error) throw threadNotes.error;
          const threads = await supabaseAdmin.from("assistant_conversations").delete().eq("user_id", userId);
          if (threads.error) throw threads.error;
          const used = await supabaseAdmin.from("assistant_usage").delete().eq("user_id", userId);
          if (used.error) throw used.error;
          // The products on their lists are kept with nothing that says whose they were; the lists go.
          const { detachShoppingLists } = await import("@/services/assistant/shoppingList.server");
          await detachShoppingLists(supabaseAdmin, userId);
          // A label they sent for review stays in the catalogue, with no trace of who sent it.
          const staged = await supabaseAdmin.from("staged_products").update({ submitted_by: null }).eq("submitted_by", userId);
          if (staged.error) throw staged.error;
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
