import { createFileRoute } from "@tanstack/react-router";
import { z } from "zod/v4";

import { apiError, apiGet, apiHandlers } from "@/lib/api-route";
import { LibraryRecipe, RecipeLink, RecipeLinkCollection } from "@/lib/api-schemas/recipes";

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
          /** Recipes by Irish cooks kept as links to their own pages, and the collections they sit in. */
          links: z.array(RecipeLink).optional(),
          linkCollections: z.array(RecipeLinkCollection).optional(),
        }),
        handler: async ({ supabase, userId }) => {
          const { membershipFor } = await import("@/services/membership.server");
          const { FIGURES_FROM, libraryRecipes, mayBrowseRecipes } = await import("@/services/recipeLibrary/library");
          const membership = await membershipFor(supabase, userId);
          if (!mayBrowseRecipes(membership)) throw apiError(403, "Not available");
          const { recipePhoto } = await import("@/services/recipeLibrary/photos");
          const { linkAbilities, linksFor } = await import("@/services/recipeLibrary/links");
          const shown = linksFor(membership.isAdmin);
          return {
            recipes: libraryRecipes().map((r) => ({ ...r, photo: recipePhoto(r.id) })),
            figures: FIGURES_FROM,
            links: shown.links.map(({ labelledHighProtein: _label, ...l }) => ({ ...l, ...linkAbilities(l) })),
            linkCollections: shown.collections.map((c) => ({ ...c })),
          };
        },
      }),
    ),
  },
});
