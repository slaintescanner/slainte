import { createFileRoute } from "@tanstack/react-router";
import { z } from "zod/v4";

import { apiError, apiGet, apiHandlers, apiPut } from "@/lib/api-route";
import { DailyTargets, TargetActivity, TargetDetails, TargetGoal, TargetSex } from "@/lib/api-schemas/targets";

// A member's calorie and macro calculator details. Membership is checked here, not on the phone,
// and the targets are worked out again here so a stored figure always matches the stored details.
export const Route = createFileRoute("/api/public/app/targets")({
  server: {
    handlers: apiHandlers(
      apiGet({
        name: "getMyTargets",
        output: z.object({ details: TargetDetails.nullable() }),
        handler: async ({ supabase, userId }) => {
          const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
          const { isMemberOrAdmin } = await import("@/services/recommend/swaps.server");
          if (!(await isMemberOrAdmin(supabaseAdmin, userId))) throw apiError(403, "Members only");
          const { data, error } = await supabase
            .from("member_targets")
            .select("sex, age, height_cm, weight_kg, activity, goal, meals")
            .eq("user_id", userId)
            .maybeSingle();
          if (error) throw error;
          if (!data) return { details: null };
          const details = TargetDetails.safeParse({
            sex: TargetSex.safeParse(data.sex).data,
            age: data.age,
            heightCm: Number(data.height_cm),
            weightKg: Number(data.weight_kg),
            activity: TargetActivity.safeParse(data.activity).data,
            goal: TargetGoal.safeParse(data.goal).data,
            meals: data.meals,
          });
          return { details: details.success ? details.data : null };
        },
      }),
      apiPut({
        name: "saveMyTargets",
        input: TargetDetails,
        output: DailyTargets,
        handler: async ({ input, supabase, userId }) => {
          const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
          const { isMemberOrAdmin } = await import("@/services/recommend/swaps.server");
          if (!(await isMemberOrAdmin(supabaseAdmin, userId))) throw apiError(403, "Members only");
          const { macroTargets } = await import("@/lib/macro-calculator");
          const t = macroTargets(input);
          if (!t.ok) throw apiError(400, "Those details are outside what the calculator covers");
          const { error } = await supabase.from("member_targets").upsert(
            {
              user_id: userId,
              sex: input.sex,
              age: input.age,
              height_cm: Math.round(input.heightCm * 10) / 10,
              weight_kg: Math.round(input.weightKg * 10) / 10,
              activity: input.activity,
              goal: input.goal,
              meals: input.meals,
              calories: t.calories,
              protein_g: t.protein,
              carbs_g: t.carbs,
              fat_g: t.fat,
              updated_at: new Date().toISOString(),
            },
            { onConflict: "user_id" },
          );
          if (error) throw error;
          return { calories: t.calories, proteinG: t.protein, carbsG: t.carbs, fatG: t.fat };
        },
      }),
    ),
  },
});
