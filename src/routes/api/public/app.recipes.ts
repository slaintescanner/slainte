import { createFileRoute } from "@tanstack/react-router";
import { z } from "zod/v4";

import { apiError, apiGet, apiHandlers, apiPost } from "@/lib/api-route";
import { RecipeToSave, SavedRecipe } from "@/lib/api-schemas/recipes";

// A member's recipe book: the recipes they kept from the agent, newest first, and keeping one.
export const Route = createFileRoute("/api/public/app/recipes")({
  server: {
    handlers: apiHandlers(
      apiGet({
        name: "listRecipes",
        output: z.object({ recipes: z.array(SavedRecipe) }),
        handler: async ({ userId }) => {
          const { mustBeMember } = await import("@/services/training.server");
          await mustBeMember(userId);
          const { RECIPE_COLUMNS, toSavedRecipe } = await import("@/services/recipes.server");
          const { MAX_RECIPES } = await import("@/services/recipes");
          // Membership is checked above, so this goes through the server's own access, always for this person only.
          const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
          // A book holds MAX_RECIPES at most, inside the row cap, so one read is the whole book.
          const { data, error } = await supabaseAdmin
            .from("saved_recipes")
            .select(RECIPE_COLUMNS)
            .eq("user_id", userId)
            .order("created_at", { ascending: false })
            .order("id")
            .limit(MAX_RECIPES);
          if (error) throw error;
          return { recipes: data.flatMap((row) => toSavedRecipe(row) ?? []) };
        },
      }),
      apiPost({
        name: "saveRecipe",
        input: RecipeToSave,
        output: z.object({ recipe: SavedRecipe }),
        handler: async ({ input, userId }) => {
          const { mustBeMember } = await import("@/services/training.server");
          await mustBeMember(userId);
          const { RECIPE_COLUMNS, toSavedRecipe } = await import("@/services/recipes.server");
          const { fitsInBook, recipeKey } = await import("@/services/recipes");
          const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
          const key = recipeKey(input.title);
          const [held, same] = await Promise.all([
            supabaseAdmin.from("saved_recipes").select("id", { count: "exact", head: true }).eq("user_id", userId),
            supabaseAdmin.from("saved_recipes").select("id").eq("user_id", userId).eq("title_key", key).maybeSingle(),
          ]);
          if (held.error) throw held.error;
          if (same.error) throw same.error;
          if (!fitsInBook(held.count ?? 0, same.data !== null)) throw apiError(400, "Your recipe book is full");
          // The same recipe kept twice stays one recipe.
          const { data, error } = await supabaseAdmin
            .from("saved_recipes")
            .upsert(
              {
                user_id: userId,
                title: input.title,
                title_key: key,
                minutes: Math.round(input.minutes),
                servings: Math.round(input.servings),
                ingredients: input.ingredients,
                steps: input.steps,
                per_serving: input.perServing,
                source: input.source,
              },
              { onConflict: "user_id,title_key" },
            )
            .select(RECIPE_COLUMNS)
            .single();
          if (error) throw error;
          const recipe = toSavedRecipe(data);
          if (!recipe) throw apiError(400, "That recipe could not be kept");
          return { recipe };
        },
      }),
    ),
  },
});
