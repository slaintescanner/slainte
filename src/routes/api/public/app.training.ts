import { createFileRoute } from "@tanstack/react-router";
import { z } from "zod/v4";

import { apiError, apiGet, apiHandlers, apiPost } from "@/lib/api-route";
import { TrainingDay, TrainingEntry, WorkoutPlan } from "@/lib/api-schemas/training";

// A day holds a handful of workouts at most; this stops a runaway phone filling one.
const PER_DAY = 12;

// A member's training calendar: the workouts they put on days between two dates, and adding one.
export const Route = createFileRoute("/api/public/app/training")({
  server: {
    handlers: apiHandlers(
      apiGet({
        name: "listTraining",
        input: z.object({ from: TrainingDay, to: TrainingDay }),
        // `started` is whether the member has ever put anything on the calendar, on any date.
        output: z.object({ entries: z.array(TrainingEntry), started: z.boolean().optional() }),
        handler: async ({ input, userId }) => {
          const { mustBeMember, toEntry, TRAINING_COLUMNS } = await import("@/services/training.server");
          await mustBeMember(userId);
          // Membership is checked above, so these go through the server's own access, always for this person only.
          const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
          // One calendar page is six weeks, far inside the row cap.
          const { data, error } = await supabaseAdmin
            .from("workout_entries")
            .select(TRAINING_COLUMNS)
            .eq("user_id", userId)
            .gte("day", input.from)
            .lte("day", input.to)
            .order("day")
            .order("created_at")
            .order("id")
            .limit(1000);
          if (error) throw error;
          let started = data.length > 0;
          if (!started) {
            const ever = await supabaseAdmin.from("workout_entries").select("id", { count: "exact", head: true }).eq("user_id", userId);
            if (ever.error) throw ever.error;
            started = (ever.count ?? 0) > 0;
          }
          return { entries: data.map(toEntry), started };
        },
      }),
      apiPost({
        name: "addTraining",
        input: z.object({ day: TrainingDay, workout: z.string().min(1).max(40), plan: WorkoutPlan.optional() }),
        output: z.object({ entry: TrainingEntry }),
        handler: async ({ input, userId }) => {
          const { mustBeMember, toEntry, TRAINING_COLUMNS } = await import("@/services/training.server");
          await mustBeMember(userId);
          // Membership is checked above, so these go through the server's own access, always for this person only.
          const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
          if (Number.isNaN(Date.parse(`${input.day}T00:00:00Z`))) throw apiError(400, "That is not a day");
          const held = await supabaseAdmin.from("workout_entries").select("id", { count: "exact", head: true }).eq("user_id", userId).eq("day", input.day);
          if (held.error) throw held.error;
          if ((held.count ?? 0) >= PER_DAY) throw apiError(400, "That day is full");
          const { data, error } = await supabaseAdmin
            .from("workout_entries")
            .insert({ user_id: userId, day: input.day, workout: input.workout, plan: input.plan ?? null })
            .select(TRAINING_COLUMNS)
            .single();
          if (error) throw error;
          return { entry: toEntry(data) };
        },
      }),
    ),
  },
});
