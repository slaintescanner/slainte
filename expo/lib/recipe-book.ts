import { useCallback, useSyncExternalStore } from "react";

import { deleteRecipe, listRecipes, type ListRecipesOutput, saveRecipe, type SaveRecipeInput } from "./api.gen";

/** One recipe kept in the recipe book. */
export type SavedRecipe = ListRecipesOutput["recipes"][number];
/** A recipe as the agent's card carries it, ready to keep. */
export type RecipeDetails = SaveRecipeInput;

// One copy of the book, shared by the agent's cards and the Recipe book screen.
let recipes: SavedRecipe[] = [];
let loaded = false;
let pending = false;
let failed = false;
const listeners = new Set<() => void>();

function emit() {
  for (const l of listeners) l();
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

/** Two recipes with the same name, whatever the capitals or spacing, are one recipe in the book. */
export function recipeKey(title: string): string {
  return title.toLowerCase().replace(/\s+/g, " ").trim();
}

/** Reads the book again. A failure keeps what is already shown. */
export function refreshRecipeBook() {
  if (pending) return;
  pending = true;
  listRecipes()
    .then((r) => {
      recipes = r.recipes;
      loaded = true;
      failed = false;
    })
    .catch(() => {
      failed = true;
    })
    .finally(() => {
      pending = false;
      emit();
    });
}

/** Keeps a recipe. It shows in the book only once the account has it, so a failure leaves nothing behind. */
export async function keepRecipe(recipe: RecipeDetails): Promise<void> {
  const { recipe: kept } = await saveRecipe(recipe);
  const key = recipeKey(kept.title);
  recipes = [kept, ...recipes.filter((r) => r.id !== kept.id && recipeKey(r.title) !== key)];
  emit();
}

/** Takes a recipe out at once, then tells the account. A write that failed is put right by the next read. */
export function dropRecipe(id: string) {
  recipes = recipes.filter((r) => r.id !== id);
  emit();
  deleteRecipe({ id }).catch(() => refreshRecipeBook());
}

export function useRecipeBook() {
  const list = useSyncExternalStore(subscribe, () => recipes, () => recipes);
  const ready = useSyncExternalStore(subscribe, () => loaded, () => loaded);
  const broken = useSyncExternalStore(subscribe, () => failed, () => failed);
  const refresh = useCallback(() => refreshRecipeBook(), []);
  return { recipes: list, loaded: ready, failed: broken, refresh };
}
