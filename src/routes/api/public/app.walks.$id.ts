import { createFileRoute } from "@tanstack/react-router";
import { z } from "zod/v4";

import { apiDelete, apiError, apiGet, apiHandlers, apiPatch } from "@/lib/api-route";
import { WalkDetail, WalkV2 } from "@/lib/api-schemas/walks";

const DETAIL = "splits, elevation";

// One of a person's own walks: its full figures, its name, and removing it with the ground it explored.
export const Route = createFileRoute("/api/public/app/walks/$id")({
  server: {
    handlers: apiHandlers(
      apiGet({
        name: "getWalk",
        input: z.object({ id: z.uuid() }),
        output: WalkDetail,
        handler: async ({ input, supabase, userId }) => {
          const { metres } = await import("@/lib/walks");
          const { mustBeOpen, pathOf, signedPhotos, toWalk, WALK_COLUMNS } = await import("@/services/walks.server");
          await mustBeOpen(supabase, userId);
          const found = await supabase.from("walks").select(`${WALK_COLUMNS}, ${DETAIL}`).eq("id", input.id).eq("user_id", userId).maybeSingle();
          if (found.error) throw found.error;
          if (!found.data) throw apiError(404, "Walk not found");
          const row = found.data;
          const [photos, earlier] = await Promise.all([
            supabase.from("walk_photos").select("id, walk_id, path, created_at").eq("walk_id", row.id).eq("user_id", userId).order("created_at"),
            supabase
              .from("walks")
              .select("id, started_at, moving_s, duration_s, distance_m, path")
              .eq("user_id", userId)
              .lt("started_at", row.started_at)
              .gte("distance_m", Math.floor(row.distance_m * 0.92))
              .lte("distance_m", Math.ceil(row.distance_m * 1.08))
              .order("started_at", { ascending: false })
              .limit(40),
          ]);
          if (photos.error) throw photos.error;
          if (earlier.error) throw earlier.error;
          // The same route: about the same length, starting and ending within 150 m of this one.
          const path = pathOf(row.path);
          const ends = (p: number[][]) => [p[0], p[p.length - 1]].map((q) => ({ lat: q?.[0] ?? 0, lng: q?.[1] ?? 0 }));
          const [a, b] = ends(path);
          const same = path.length > 1
            ? earlier.data.find((w) => {
                const other = pathOf(w.path);
                if (other.length < 2) return false;
                const [c, d] = ends(other);
                return metres(a!, c!) <= 150 && metres(b!, d!) <= 150;
              })
            : undefined;
          const pairs = (v: unknown): number[][] =>
            Array.isArray(v) ? v.filter((p): p is number[] => Array.isArray(p) && p.length === 2 && p.every((n) => typeof n === "number")) : [];
          const splits = Array.isArray(row.splits)
            ? row.splits.flatMap((s) => {
                const o = s as { m?: unknown; s?: unknown } | null;
                return o && typeof o.m === "number" && typeof o.s === "number" ? [{ m: o.m, s: o.s }] : [];
              })
            : [];
          return {
            ...toWalk(row),
            splits,
            elevation: pairs(row.elevation),
            photos: await signedPhotos(photos.data, new Map([[row.id, row.place ?? row.county]])),
            previous: same ? { id: same.id, startedAt: new Date(same.started_at).toISOString(), movingS: same.moving_s ?? same.duration_s } : null,
          };
        },
      }),
      apiPatch({
        name: "renameWalk",
        input: z.object({ id: z.uuid(), title: z.string().trim().min(1).max(60) }),
        output: WalkV2,
        handler: async ({ input, supabase, userId }) => {
          const { toWalk, WALK_COLUMNS } = await import("@/services/walks.server");
          const owned = await supabase.from("walks").select("id").eq("id", input.id).eq("user_id", userId).maybeSingle();
          if (owned.error) throw owned.error;
          if (!owned.data) throw apiError(404, "Walk not found");
          const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
          const { data, error } = await supabaseAdmin.from("walks").update({ title: input.title }).eq("id", input.id).eq("user_id", userId).select(WALK_COLUMNS).single();
          if (error) throw error;
          return toWalk(data);
        },
      }),
      apiDelete({
        name: "deleteWalk",
        input: z.object({ id: z.uuid() }),
        output: z.object({ ok: z.boolean() }),
        handler: async ({ input, supabase, userId }) => {
          const photos = await supabase.from("walk_photos").select("path").eq("walk_id", input.id).eq("user_id", userId);
          if (photos.error) throw photos.error;
          const { data, error } = await supabase
            .from("walks")
            .delete()
            .eq("id", input.id)
            .eq("user_id", userId)
            .select("id");
          if (error) throw error;
          if (!data.length) throw apiError(404, "Walk not found");
          if (photos.data.length) {
            const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
            const { PHOTO_BUCKET } = await import("@/services/walks.server");
            await supabaseAdmin.storage.from(PHOTO_BUCKET).remove(photos.data.map((p) => p.path)).catch(() => {});
          }
          return { ok: true };
        },
      }),
    ),
  },
});
