import { createFileRoute } from "@tanstack/react-router";
import { z } from "zod/v4";

import { apiGet, apiHandlers } from "@/lib/api-route";
import { WalkV2 } from "@/lib/api-schemas/walks";
import { mustBeOpen } from "@/services/walks.server";

const PAGE = 200;

// A person's own walks between two moments, newest first, for the history list, calendar and map.
// `more` says the stretch held more than one page; ask again with `to` set to the last walk's start.
export const Route = createFileRoute("/api/public/app/walk-history")({
  server: {
    handlers: apiHandlers(
      apiGet({
        name: "listWalksBetween",
        input: z.object({ from: z.iso.datetime({ offset: true }).optional(), to: z.iso.datetime({ offset: true }).optional() }),
        output: z.object({ walks: z.array(WalkV2), more: z.boolean() }),
        handler: async ({ input, supabase, userId }) => {
          await mustBeOpen(supabase, userId);
          const { toWalk, WALK_COLUMNS } = await import("@/services/walks.server");
          let query = supabase.from("walks").select(WALK_COLUMNS).eq("user_id", userId);
          if (input.from) query = query.gte("started_at", input.from);
          if (input.to) query = query.lt("started_at", input.to);
          const { data, error } = await query.order("started_at", { ascending: false }).order("id", { ascending: false }).limit(PAGE + 1);
          if (error) throw error;
          return { walks: data.slice(0, PAGE).map(toWalk), more: data.length > PAGE };
        },
      }),
    ),
  },
});
