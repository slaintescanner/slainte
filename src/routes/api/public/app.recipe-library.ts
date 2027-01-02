import { createFileRoute } from "@tanstack/react-router";
import { z } from "zod/v4";

import { apiError, apiGet, apiHandlers } from "@/lib/api-route";
import { LibraryRecipe } from "@/lib/api-schemas/recipes";

// Sláinte's own recipes, all of them at once: the phone searches and filters the list itself, so
// nothing is asked of the server, or of any AI, while someone browses.
export const Route = createFileRoute("/api/public/app/recipe-library")({
  server: {
    handlers: apiHandlers(
      apiGet({
        name: "listRecipeLibrary",
        output: z.object({
          recipes: z.array(LibraryRecipe),
          /** Where the ingredient figures come from, for the recipe page to say. */
          figures: z.object({ name: z.string(), url: z.string(), licence: z.string() }),
        }),
        handler: async ({ supabase, userId }) => {
          const { membershipFor } = await import("@/services/membership.server");
          const { FIGURES_FROM, libraryRecipes, mayBrowseRecipes } = await import("@/services/recipeLibrary/library");
          if (!mayBrowseRecipes(await membershipFor(supabase, userId))) throw apiError(403, "Not available");
          const { recipePhoto } = await import("@/services/recipeLibrary/photos");
          return { recipes: libraryRecipes().map((r) => ({ ...r, photo: recipePhoto(r.id) })), figures: FIGURES_FROM };
        },
      }),
    ),
  },
});
