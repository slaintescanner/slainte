import { createFileRoute } from "@tanstack/react-router";
import { z } from "zod/v4";

import { apiDelete, apiHandlers } from "@/lib/api-route";

// Removes one of the caller's own scans; row-level security keeps it to their rows.
export const Route = createFileRoute("/api/public/app/scans/$id")({
  server: {
    handlers: apiHandlers(
      apiDelete({
        name: "deleteMyScan",
        input: z.object({ id: z.uuid() }),
        output: z.object({ ok: z.boolean() }),
        handler: async ({ input, supabase }) => {
          const { error } = await supabase.from("scans").delete().eq("id", input.id);
          if (error) throw error;
          return { ok: true };
        },
      }),
    ),
  },
});
