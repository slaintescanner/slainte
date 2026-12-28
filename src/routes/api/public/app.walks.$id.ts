import { createFileRoute } from "@tanstack/react-router";
import { z } from "zod/v4";

import { apiDelete, apiError, apiHandlers } from "@/lib/api-route";

// Removing one of a person's own walks, and the ground it claimed with it.
export const Route = createFileRoute("/api/public/app/walks/$id")({
  server: {
    handlers: apiHandlers(
      apiDelete({
        name: "deleteWalk",
        input: z.object({ id: z.uuid() }),
        output: z.object({ ok: z.boolean() }),
        handler: async ({ input, supabase, userId }) => {
          const { data, error } = await supabase
            .from("walks")
            .delete()
            .eq("id", input.id)
            .eq("user_id", userId)
            .select("id");
          if (error) throw error;
          if (!data.length) throw apiError(404, "Walk not found");
          return { ok: true };
        },
      }),
    ),
  },
});
