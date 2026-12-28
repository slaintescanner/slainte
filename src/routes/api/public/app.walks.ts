import type { SupabaseClient } from "@supabase/supabase-js";
import { createFileRoute } from "@tanstack/react-router";
import { z } from "zod/v4";

import type { Database } from "@/integrations/supabase/types";
import { apiError, apiGet, apiHandlers, apiPost } from "@/lib/api-route";
import { NewWalk, Walk, WalkTotals } from "@/lib/api-schemas/walks";

type Row = Pick<
  Database["public"]["Tables"]["walks"]["Row"],
  | "id"
  | "started_at"
  | "ended_at"
  | "distance_m"
  | "duration_s"
  | "is_loop"
  | "area_m2"
  | "county"
  | "path"
>;
const COLUMNS = "id, started_at, ended_at, distance_m, duration_s, is_loop, area_m2, county, path";

function pathOf(value: unknown): number[][] {
  if (!Array.isArray(value)) return [];
  return value.filter(
    (p): p is [number, number] =>
      Array.isArray(p) && p.length === 2 && typeof p[0] === "number" && typeof p[1] === "number",
  );
}

const toWalk = (row: Row) => ({
  id: row.id,
  startedAt: new Date(row.started_at).toISOString(),
  endedAt: new Date(row.ended_at).toISOString(),
  distanceM: row.distance_m,
  durationS: row.duration_s,
  isLoop: row.is_loop,
  areaM2: row.area_m2,
  county: row.county,
  path: pathOf(row.path),
});

/** The walk map is checked here, not on the phone. */
async function mustBeOpen(supabase: SupabaseClient<Database>, userId: string) {
  const { membershipFor } = await import("@/services/membership.server");
  const { walkMapOpenFor } = await import("@/services/walks.server");
  if (!walkMapOpenFor(await membershipFor(supabase, userId)))
    throw apiError(403, "The walk map is not open yet");
}

// A person's own recorded walks. Distance, loop and ground claimed are worked out here from the
// points, so a saved figure never rests on what the phone said.
export const Route = createFileRoute("/api/public/app/walks")({
  server: {
    handlers: apiHandlers(
      apiGet({
        name: "listMyWalks",
        output: z.object({ walks: z.array(Walk), totals: WalkTotals }),
        handler: async ({ supabase, userId }) => {
          await mustBeOpen(supabase, userId);
          const [list, totals] = await Promise.all([
            supabase
              .from("walks")
              .select(COLUMNS)
              .eq("user_id", userId)
              .order("started_at", { ascending: false })
              .order("id", { ascending: false })
              .limit(30),
            supabase.rpc("my_walk_totals"),
          ]);
          if (list.error) throw list.error;
          if (totals.error) throw totals.error;
          const t = totals.data?.[0];
          return {
            walks: list.data.map(toWalk),
            totals: {
              walks: Number(t?.walks ?? 0),
              distanceM: Number(t?.distance_m ?? 0),
              loops: Number(t?.loops ?? 0),
              areaM2: Number(t?.area_m2 ?? 0),
              counties: t?.counties ?? [],
            },
          };
        },
      }),
      apiPost({
        name: "saveWalk",
        input: NewWalk,
        output: Walk,
        handler: async ({ input, supabase, userId }) => {
          await mustBeOpen(supabase, userId);
          const { cleanTrack, MIN_WALK_M, summarise, thin } = await import("@/lib/walks");
          const track = cleanTrack([...input.points].sort((a, b) => a.t - b.t));
          const s = summarise(track);
          const first = track[0];
          const last = track[track.length - 1];
          if (!first || !last || s.distanceM < MIN_WALK_M)
            throw apiError(400, "That walk is too short to keep");
          // A phone clock can run fast; only a time a day ahead is refused.
          if (last.t > Date.now() + 24 * 3_600_000)
            throw apiError(400, "That walk has not happened yet");
          const round = (n: number) => Math.round(n * 1e5) / 1e5;
          // Only the server may add a walk, so the figures stored are always the ones worked out here.
          const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
          const { data, error } = await supabaseAdmin
            .from("walks")
            .insert({
              user_id: userId,
              started_at: new Date(first.t).toISOString(),
              ended_at: new Date(last.t).toISOString(),
              distance_m: s.distanceM,
              duration_s: s.durationS,
              is_loop: s.isLoop,
              area_m2: s.areaM2,
              county: input.county ?? null,
              path: thin(track).map((p) => [round(p.lat), round(p.lng)]),
            })
            .select(COLUMNS)
            .single();
          if (error) throw error;
          return toWalk(data);
        },
      }),
    ),
  },
});
