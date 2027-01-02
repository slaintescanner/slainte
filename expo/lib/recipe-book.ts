import { useCallback, useSyncExternalStore } from "react";

import { deleteRecipe, listRecipes, type ListRecipesOutput, saveRecipe, type SaveRecipeInput } from "./api.gen";
import { createRecipeBookStore } from "./recipe-book-state";

export { recipeKey } from "./recipe-book-state";

/** One recipe kept in the recipe book. */
export type SavedRecipe = ListRecipesOutput["recipes"][number];
/** A recipe as the agent's card carries it, ready to keep. */
export type RecipeDetails = SaveRecipeInput;

// Shared by recipe cards and the book screen, cleared whenever the account changes.
const book = createRecipeBookStore<SavedRecipe, RecipeDetails>({
  list: async () => (await listRecipes()).recipes,
  save: async (details) => (await saveRecipe(details)).recipe,
  remove: (id) => deleteRecipe({ id }),
});

export function clearRecipeBook() {
  book.clear();
}

/** Reads the book again. A failure keeps what is already shown. */
export function refreshRecipeBook() {
  void book.refresh();
}

/** Keeps a recipe. It shows in the book only once the account has it, so a failure leaves nothing behind. */
export async function keepRecipe(recipe: RecipeDetails): Promise<void> {
  await book.keep(recipe);
}

/** Takes a recipe out at once, then tells the account. A write that failed is put right by the next read. */
export function dropRecipe(id: string) {
  book.drop(id);
}

export function useRecipeBook() {
  const list = useSyncExternalStore(book.subscribe, book.getRecipes, book.getRecipes);
  const ready = useSyncExternalStore(book.subscribe, book.isLoaded, book.isLoaded);
  const broken = useSyncExternalStore(book.subscribe, book.hasFailed, book.hasFailed);
  const refresh = useCallback(() => refreshRecipeBook(), []);
  return { recipes: list, loaded: ready, failed: broken, refresh };
}
