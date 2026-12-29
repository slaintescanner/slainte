import { createFileRoute } from "@tanstack/react-router";
import { z } from "zod/v4";

import { apiDelete, apiError, apiHandlers } from "@/lib/api-route";

// Removing one of a person's own walk photos, and the stored picture with it.
export const Route = createFileRoute("/api/public/app/walk-photos/$id")({
  server: {
    handlers: apiHandlers(
      apiDelete({
        name: "deleteWalkPhoto",
        input: z.object({ id: z.uuid() }),
        output: z.object({ ok: z.boolean() }),
        handler: async ({ input, supabase, userId }) => {
          const found = await supabase.from("walk_photos").select("id, path").eq("id", input.id).eq("user_id", userId).maybeSingle();
          if (found.error) throw found.error;
          if (!found.data) throw apiError(404, "Photo not found");
          const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
          const { PHOTO_BUCKET } = await import("@/services/walks.server");
          const gone = await supabaseAdmin.from("walk_photos").delete().eq("id", input.id).eq("user_id", userId);
          if (gone.error) throw gone.error;
          await supabaseAdmin.storage.from(PHOTO_BUCKET).remove([found.data.path]).catch(() => {});
          return { ok: true };
        },
      }),
    ),
  },
});
