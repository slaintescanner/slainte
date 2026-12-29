import { createFileRoute } from "@tanstack/react-router";
import { z } from "zod/v4";

import { apiError, apiGet, apiHandlers, apiPost } from "@/lib/api-route";
import { NewWalkV2, WalkTotalsV2, WalkV2 } from "@/lib/api-schemas/walks";
import { mustBeOpen } from "@/services/walks.server";

// A person's own recorded walks. Distance, moving time, loop, climb and new ground are worked out
// here from the points, so a saved figure never rests on what the phone said.
export const Route = createFileRoute("/api/public/app/walks")({
  server: {
    handlers: apiHandlers(
      apiGet({
        name: "listMyWalks",
        output: z.object({ walks: z.array(WalkV2), totals: WalkTotalsV2 }),
        handler: async ({ supabase, userId }) => {
          await mustBeOpen(supabase, userId);
          const { toWalk, totalsOf, WALK_COLUMNS, walkStats } = await import("@/services/walks.server");
          const [list, stats] = await Promise.all([
            supabase
              .from("walks")
              .select(WALK_COLUMNS)
              .eq("user_id", userId)
              .order("started_at", { ascending: false })
              .order("id", { ascending: false })
              .limit(30),
            walkStats(supabase),
          ]);
          if (list.error) throw list.error;
          return { walks: list.data.map(toWalk), totals: totalsOf(stats) };
        },
      }),
      apiPost({
        name: "saveWalk",
        input: NewWalkV2,
        output: WalkV2,
        handler: async ({ input, supabase, userId }) => {
          await mustBeOpen(supabase, userId);
          const { elevationGain, elevationProfile, kmSplits, MIN_WALK_M, thin, walkFigures } = await import("@/lib/walks");
          const { claimGround, toWalk, WALK_COLUMNS } = await import("@/services/walks.server");
          // The same recording sent twice, by a retry or a second tap, is one walk.
          if (input.clientId) {
            const again = await supabase.from("walks").select(WALK_COLUMNS).eq("user_id", userId).eq("client_id", input.clientId).maybeSingle();
            if (again.error) throw again.error;
            if (again.data) return toWalk(again.data);
          }
          const f = walkFigures([...input.points].sort((a, b) => a.t - b.t));
          const first = f.track[0];
          const last = f.track[f.track.length - 1];
          if (!first || !last || f.distanceM < MIN_WALK_M)
            throw apiError(400, "That walk is too short to keep");
          // A phone clock can run fast; only a time a day ahead is refused.
          if (last.t > Date.now() + 24 * 3_600_000)
            throw apiError(400, "That walk has not happened yet");
          const round = (n: number) => Math.round(n * 1e5) / 1e5;
          const profile = elevationProfile(f.track);
          // Only the server may add a walk, so the figures stored are always the ones worked out here.
          const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
          const { data, error } = await supabaseAdmin
            .from("walks")
            .insert({
              user_id: userId,
              client_id: input.clientId ?? null,
              title: input.title || null,
              place: input.place || null,
              started_at: new Date(first.t).toISOString(),
              ended_at: new Date(last.t).toISOString(),
              distance_m: f.distanceM,
              duration_s: f.durationS,
              moving_s: f.movingS,
              is_loop: f.isLoop,
              area_m2: f.areaM2,
              county: input.county ?? null,
              elevation_gain_m: elevationGain(f.track),
              splits: kmSplits(f.track),
              elevation: profile.length ? profile : null,
              path: thin(f.track).map((p) => [round(p.lat), round(p.lng)]),
            })
            .select(WALK_COLUMNS)
            .single();
          if (error) {
            // Two saves of one recording raced: the first one's walk is the answer.
            if (error.code === "23505" && input.clientId) {
              const won = await supabase.from("walks").select(WALK_COLUMNS).eq("user_id", userId).eq("client_id", input.clientId).single();
              if (won.error) throw won.error;
              return toWalk(won.data);
            }
            throw error;
          }
          // The walk is kept even when its ground cannot be counted just now.
          const fresh = await claimGround(userId, data.id, f.track).catch((e) => {
            console.error("walk ground not counted", e);
            return 0;
          });
          return toWalk({ ...data, new_ground_m: fresh });
        },
      }),
    ),
  },
});
