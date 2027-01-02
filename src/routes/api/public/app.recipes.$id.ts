import { createFileRoute } from "@tanstack/react-router";
import { z } from "zod/v4";

import { apiDelete, apiHandlers } from "@/lib/api-route";

// One recipe in a member's recipe book: taking it out.
export const Route = createFileRoute("/api/public/app/recipes/$id")({
  server: {
    handlers: apiHandlers(
      apiDelete({
        name: "deleteRecipe",
        input: z.object({ id: z.uuid() }),
        output: z.object({ ok: z.boolean() }),
        handler: async ({ input, supabase, userId }) => {
          const { error } = await supabase.from("saved_recipes").delete().eq("id", input.id).eq("user_id", userId);
          if (error) throw error;
          return { ok: true };
        },
      }),
    ),
  },
});
