import { createFileRoute } from "@tanstack/react-router";
import { z } from "zod/v4";

import { apiDelete, apiError, apiHandlers, apiPatch } from "@/lib/api-route";
import { TrainingEntry, TrainingStatus } from "@/lib/api-schemas/training";

// One workout on a member's calendar: marking it done or skipped, its notes, and taking it off.
export const Route = createFileRoute("/api/public/app/training/$id")({
  server: {
    handlers: apiHandlers(
      apiPatch({
        name: "updateTraining",
        input: z.object({ id: z.uuid(), status: TrainingStatus.optional(), notes: z.string().max(1000).optional() }),
        output: z.object({ entry: TrainingEntry }),
        handler: async ({ input, userId }) => {
          const { mustBeMember, toEntry, TRAINING_COLUMNS } = await import("@/services/training.server");
          await mustBeMember(userId);
          // Membership is checked above, so this goes through the server's own access, always for this person only.
          const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
          const change: { status?: string; completed_at?: string | null; notes?: string } = {};
          if (input.status) {
            change.status = input.status;
            change.completed_at = input.status === "completed" ? new Date().toISOString() : null;
          }
          if (input.notes !== undefined) change.notes = input.notes;
          const query = supabaseAdmin.from("workout_entries");
          const { data, error } = Object.keys(change).length
            ? await query.update(change).eq("id", input.id).eq("user_id", userId).select(TRAINING_COLUMNS).maybeSingle()
            : await query.select(TRAINING_COLUMNS).eq("id", input.id).eq("user_id", userId).maybeSingle();
          if (error) throw error;
          if (!data) throw apiError(404, "Workout not found");
          return { entry: toEntry(data) };
        },
      }),
      apiDelete({
        name: "deleteTraining",
        input: z.object({ id: z.uuid() }),
        output: z.object({ ok: z.boolean() }),
        handler: async ({ input, supabase, userId }) => {
          const { error } = await supabase.from("workout_entries").delete().eq("id", input.id).eq("user_id", userId);
          if (error) throw error;
          return { ok: true };
        },
      }),
    ),
  },
});
