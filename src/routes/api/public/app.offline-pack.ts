import { createFileRoute } from "@tanstack/react-router";
import { z } from "zod/v4";

import { apiError, apiGet, apiHandlers } from "@/lib/api-route";

// The newest Offline Scanning pack for a Sláinte+ member, as a link that works for five minutes, long enough to start the download. A pack
// still being tested is only offered to admins.
export const Route = createFileRoute("/api/public/app/offline-pack")({
  server: {
    handlers: apiHandlers(
      apiGet({
        name: "getOfflinePack",
        output: z.object({
          pack: z
            .object({
              version: z.number(),
              createdAt: z.string(),
              count: z.number(),
              bytes: z.number(),
              sha256: z.string(),
              url: z.string(),
            })
            .nullable(),
        }),
        handler: async ({ supabase, userId }) => {
          const { membershipFor } = await import("@/services/membership.server");
          const membership = await membershipFor(supabase, userId);
          if (!membership.isMember) throw apiError(403, "Members only");
          const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
          const { data, error } = await supabaseAdmin
            .from("offline_packs")
            .select("version, created_at, item_count, bytes, sha256, path")
            .in("status", membership.isAdmin ? ["live", "test"] : ["live"])
            .order("version", { ascending: false })
            .limit(1)
            .maybeSingle();
          if (error) throw error;
          if (!data) return { pack: null };
          const link = await supabaseAdmin.storage.from("offline-packs").createSignedUrl(data.path, 300);
          if (link.error) throw link.error;
          return {
            pack: { version: data.version, createdAt: data.created_at, count: data.item_count, bytes: data.bytes, sha256: data.sha256, url: link.data.signedUrl },
          };
        },
      }),
    ),
  },
});
