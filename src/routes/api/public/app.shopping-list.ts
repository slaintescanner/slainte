import { createFileRoute } from "@tanstack/react-router";
import { z } from "zod/v4";

import { apiDelete, apiGet, apiHandlers } from "@/lib/api-route";
import { ShoppingItem } from "@/lib/api-schemas/assistant";

// The signed-in person's shopping lists, one per shop, as the agent saved them.
export const Route = createFileRoute("/api/public/app/shopping-list")({
  server: {
    handlers: apiHandlers(
      apiGet({
        name: "listShoppingItems",
        output: z.object({ items: z.array(ShoppingItem) }),
        handler: async ({ supabase }) => {
          const { listShoppingItems } = await import("@/services/assistant/shoppingList.server");
          return { items: await listShoppingItems(supabase) };
        },
      }),
      apiDelete({
        name: "clearShoppingList",
        input: z.object({ shop: z.string().trim().min(1).max(40) }),
        output: z.object({ cleared: z.boolean() }),
        handler: async ({ input, supabase, userId }) => {
          const { clearShoppingList } = await import("@/services/assistant/shoppingList.server");
          await clearShoppingList(supabase, userId, input.shop);
          return { cleared: true };
        },
      }),
    ),
  },
});
