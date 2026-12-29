import { createFileRoute } from "@tanstack/react-router";
import { z } from "zod/v4";

import { apiGet, apiHandlers, apiPost } from "@/lib/api-route";
import { WalkSummary } from "@/lib/api-schemas/walks";
import { mustBeOpen } from "@/services/walks.server";

// What the walking section's Home and You screens open on: this week against the goal, today,
// the streak, all-time totals and what has been earned. Every figure is the person's own.
export const Route = createFileRoute("/api/public/app/walk-summary")({
  server: {
    handlers: apiHandlers(
      apiGet({
        name: "getWalkSummary",
        output: WalkSummary,
        handler: async ({ supabase, userId }) => {
          await mustBeOpen(supabase, userId);
          const { streakDays } = await import("@/lib/walks");
          const { achievementsFor, DEFAULT_WEEKLY_GOAL_M, totalsOf, walkStats } = await import("@/services/walks.server");
          const [stats, settings, words] = await Promise.all([
            walkStats(supabase),
            supabase.from("walk_settings").select("weekly_goal_m").eq("user_id", userId).maybeSingle(),
            supabase.from("irish_words_seen").select("word_id", { count: "exact", head: true }).eq("user_id", userId).in("outcome", ["correct", "wrong"]),
          ]);
          if (settings.error) throw settings.error;
          if (words.error) throw words.error;
          const streak = streakDays(stats.days, stats.today);
          return {
            goalM: settings.data?.weekly_goal_m ?? DEFAULT_WEEKLY_GOAL_M,
            weekM: stats.week.reduce((sum, m) => sum + m, 0),
            week: stats.week,
            todayM: stats.todayM,
            streakDays: streak,
            totals: totalsOf(stats),
            achievements: achievementsFor(stats, streak),
            words: words.count ?? 0,
          };
        },
      }),
      apiPost({
        name: "setWalkGoal",
        input: z.object({ goalM: z.number().int().min(1000).max(500_000) }),
        output: z.object({ goalM: z.number() }),
        handler: async ({ input, supabase, userId }) => {
          await mustBeOpen(supabase, userId);
          const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
          const { error } = await supabaseAdmin
            .from("walk_settings")
            .upsert({ user_id: userId, weekly_goal_m: input.goalM, updated_at: new Date().toISOString() }, { onConflict: "user_id" });
          if (error) throw error;
          return { goalM: input.goalM };
        },
      }),
    ),
  },
});
