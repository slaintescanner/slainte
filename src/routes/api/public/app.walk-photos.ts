import { createFileRoute } from "@tanstack/react-router";
import { z } from "zod/v4";

import { apiError, apiGet, apiHandlers, apiPost } from "@/lib/api-route";
import { WalkPhoto } from "@/lib/api-schemas/walks";
import { mustBeOpen } from "@/services/walks.server";

const PAGE = 60;
// The phone shrinks a photo to this before sending, so the whole request stays under the 1 MB every request is held to.
const MAX_CHARS = 1_000_000;

// Photos a person adds to their own walks. They are kept privately and shown only to that person,
// through addresses that stop working after an hour.
export const Route = createFileRoute("/api/public/app/walk-photos")({
  server: {
    handlers: apiHandlers(
      apiGet({
        name: "listWalkPhotos",
        input: z.object({ before: z.iso.datetime({ offset: true }).optional() }),
        output: z.object({ photos: z.array(WalkPhoto), more: z.boolean() }),
        handler: async ({ input, supabase, userId }) => {
          await mustBeOpen(supabase, userId);
          const { signedPhotos } = await import("@/services/walks.server");
          let query = supabase.from("walk_photos").select("id, walk_id, path, created_at").eq("user_id", userId);
          if (input.before) query = query.lt("created_at", input.before);
          const { data, error } = await query.order("created_at", { ascending: false }).order("id", { ascending: false }).limit(PAGE + 1);
          if (error) throw error;
          const rows = data.slice(0, PAGE);
          const ids = [...new Set(rows.map((r) => r.walk_id))];
          const walks = ids.length ? await supabase.from("walks").select("id, place, county").eq("user_id", userId).in("id", ids) : { data: [], error: null };
          if (walks.error) throw walks.error;
          const places = new Map((walks.data ?? []).map((w) => [w.id, w.place ?? w.county]));
          return { photos: await signedPhotos(rows, places), more: data.length > PAGE };
        },
      }),
      apiPost({
        name: "addWalkPhoto",
        input: z.object({ walkId: z.uuid(), image: z.string().max(MAX_CHARS) }),
        output: WalkPhoto,
        handler: async ({ input, supabase, userId }) => {
          await mustBeOpen(supabase, userId);
          const { MAX_PHOTOS_PER_WALK, PHOTO_BUCKET, signedPhotos } = await import("@/services/walks.server");
          const walk = await supabase.from("walks").select("id, place, county").eq("id", input.walkId).eq("user_id", userId).maybeSingle();
          if (walk.error) throw walk.error;
          if (!walk.data) throw apiError(404, "Walk not found");
          const count = await supabase.from("walk_photos").select("id", { count: "exact", head: true }).eq("walk_id", input.walkId).eq("user_id", userId);
          if (count.error) throw count.error;
          if ((count.count ?? 0) >= MAX_PHOTOS_PER_WALK) throw apiError(400, `A walk holds up to ${MAX_PHOTOS_PER_WALK} photos`);
          const base64 = input.image.replace(/^data:image\/jpe?g;base64,/, "");
          let bytes: Uint8Array;
          try {
            bytes = Uint8Array.from(atob(base64), (c) => c.charCodeAt(0));
          } catch {
            throw apiError(400, "That photo could not be read");
          }
          // Only a real JPEG picture is kept.
          if (bytes.length < 1000 || bytes[0] !== 0xff || bytes[1] !== 0xd8 || bytes[2] !== 0xff) throw apiError(400, "That photo could not be read");
          const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
          const path = `${userId}/${input.walkId}/${crypto.randomUUID()}.jpg`;
          const up = await supabaseAdmin.storage.from(PHOTO_BUCKET).upload(path, bytes, { contentType: "image/jpeg", upsert: false });
          if (up.error) throw up.error;
          const { data, error } = await supabaseAdmin
            .from("walk_photos")
            .insert({ user_id: userId, walk_id: input.walkId, path })
            .select("id, walk_id, path, created_at")
            .single();
          if (error) {
            await supabaseAdmin.storage.from(PHOTO_BUCKET).remove([path]).catch(() => {});
            throw error;
          }
          const [photo] = await signedPhotos([data], new Map([[input.walkId, walk.data.place ?? walk.data.county]]));
          if (!photo) throw apiError(500, "That photo could not be opened");
          return photo;
        },
      }),
    ),
  },
});
