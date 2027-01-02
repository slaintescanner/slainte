import { useFocusEffect } from "expo-router";
import { useCallback, useMemo, useState } from "react";

import { useToast } from "@/components/ui/Toast";
import { success, tick } from "@/lib/haptics";
import { dropRecipe, keepRecipe, useRecipeBook } from "@/lib/recipe-book";
import { type RecipeEntry, recipeEntries, toKeep } from "@/lib/recipe-filter";
import type { LinkCollection, RecipeLink } from "@/lib/recipe-links";
import { useRecipeLibrary } from "@/lib/recipe-library";

// Stable empties, so the lists keep their identity while nothing has loaded.
const NO_LINKS: RecipeLink[] = [];
const NO_COLLECTIONS: LinkCollection[] = [];

/** The library and the person's own recipe book as one list. Either can fail without hiding the other. */
export function useRecipes() {
  const { library, failed: libraryFailed, refresh: readLibrary } = useRecipeLibrary();
  const { recipes: book, loaded: bookLoaded, failed: bookFailed, refresh: readBook } = useRecipeBook();
  useFocusEffect(
    useCallback(() => {
      readBook();
      if (!library) readLibrary();
    }, [readBook, readLibrary, library]),
  );
  const entries = useMemo(() => recipeEntries(library?.recipes ?? [], book), [library, book]);
  const retry = useCallback(() => {
    readBook();
    readLibrary();
  }, [readBook, readLibrary]);
  return {
    entries,
    figures: library?.figures ?? null,
    /** Recipes by Irish cooks kept as links. An older server sends none. */
    links: library?.links ?? NO_LINKS,
    linkCollections: library?.linkCollections ?? NO_COLLECTIONS,
    /** Still waiting for the first answer from the library. */
    loading: !library && !libraryFailed,
    libraryFailed: !library && libraryFailed,
    bookFailed: !bookLoaded && bookFailed,
    bookLoaded,
    retry,
  };
}

/** The heart: keeps a recipe in the recipe book, or takes it out with a way back. */
export function useKeep(recipe: RecipeEntry) {
  const toast = useToast();
  const { recipes: book, loaded } = useRecipeBook();
  const [busy, setBusy] = useState(false);
  const kept = recipe.keptId !== null;

  const toggle = () => {
    if (busy || !loaded) return;
    tick();
    if (recipe.keptId) {
      const copy = book.find((k) => k.id === recipe.keptId);
      const restore = dropRecipe(recipe.keptId);
      toast.show({
        message: "Removed from Saved",
        ...(copy
          ? {
              action: {
                label: "Undo",
                onPress: () => {
                  const { id: _id, savedAt: _savedAt, ...details } = copy;
                  void restore(details).catch(() => toast.show({ message: "That recipe could not be put back." }));
                },
              },
            }
          : {}),
      });
      return;
    }
    setBusy(true);
    keepRecipe(toKeep(recipe, book))
      .then(() => {
        success();
        toast.show({ message: "Saved to your recipe book", symbol: "heart.fill" });
      })
      .catch(() => toast.show({ message: "That recipe could not be saved. Try again." }))
      .finally(() => setBusy(false));
  };

  // Shown as kept the moment it is pressed; a save that fails turns it back.
  return { kept: kept || busy, ready: loaded, toggle };
}
