import type { z } from "zod/v4";

import type { Database } from "@/integrations/supabase/types";
import { RecipeBlock } from "@/lib/api-schemas/agent-blocks";
import type { SavedRecipe } from "@/lib/api-schemas/recipes";

type Row = Pick<Database["public"]["Tables"]["saved_recipes"]["Row"], "id" | "title" | "minutes" | "servings" | "ingredients" | "steps" | "per_serving" | "source" | "created_at">;

export const RECIPE_COLUMNS = "id, title, minutes, servings, ingredients, steps, per_serving, source, created_at";

/** A stored recipe the phone can trust, or none when the row does not read as a recipe. */
export function toSavedRecipe(row: Row): z.infer<typeof SavedRecipe> | null {
  const read = RecipeBlock.safeParse({
    type: "recipe",
    title: row.title,
    minutes: row.minutes,
    servings: row.servings,
    ingredients: row.ingredients,
    steps: row.steps,
    perServing: row.per_serving,
    source: row.source,
  });
  if (!read.success) return null;
  const { type: _type, ...recipe } = read.data;
  return { ...recipe, id: row.id, savedAt: new Date(row.created_at).toISOString() };
}
