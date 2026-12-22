import { createFileRoute } from "@tanstack/react-router";
import { z } from "zod/v4";

import { apiDelete, apiError, apiHandlers, apiPatch } from "@/lib/api-route";
import { ShoppingItem } from "@/lib/api-schemas/assistant";

// One product on a shopping list: mark it added to the trolley, or take it off the list.
export const Route = createFileRoute("/api/public/app/shopping-list/$id")({
  server: {
    handlers: apiHandlers(
      apiPatch({
        name: "updateShoppingItem",
        input: z.object({ id: z.uuid(), status: z.enum(["pending", "added", "failed"]) }),
        output: ShoppingItem,
        handler: async ({ input, supabase }) => {
          const { setShoppingItemStatus } = await import("@/services/assistant/shoppingList.server");
          const item = await setShoppingItemStatus(supabase, input.id, input.status);
          if (!item) throw apiError(404, "Not on your list");
          return item;
        },
      }),
      apiDelete({
        name: "removeShoppingItem",
        input: z.object({ id: z.uuid() }),
        output: z.object({ removed: z.boolean() }),
        handler: async ({ input, supabase }) => {
          const { removeShoppingItem } = await import("@/services/assistant/shoppingList.server");
          await removeShoppingItem(supabase, input.id);
          return { removed: true };
        },
      }),
    ),
  },
});
