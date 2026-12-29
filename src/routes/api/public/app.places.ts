import { createFileRoute } from "@tanstack/react-router";
import { z } from "zod/v4";

import { apiGet, apiHandlers } from "@/lib/api-route";
import { mustBeOpen } from "@/services/walks.server";

// Finding a town, village or townland in Ireland or Britain for the walking map's search box.
// Answers come from OpenStreetMap's public search; the search text is all that is sent to it.
export const Route = createFileRoute("/api/public/app/places")({
  server: {
    handlers: apiHandlers(
      apiGet({
        name: "findPlace",
        input: z.object({ q: z.string().trim().min(2).max(80) }),
        output: z.object({
          places: z.array(z.object({ name: z.string(), detail: z.string(), lat: z.number(), lng: z.number() })),
          // False when the search itself could not be reached.
          ok: z.boolean(),
        }),
        handler: async ({ input, supabase, userId }) => {
          await mustBeOpen(supabase, userId);
          const url = new URL("https://nominatim.openstreetmap.org/search");
          url.search = new URLSearchParams({ format: "jsonv2", limit: "6", countrycodes: "ie,gb", "accept-language": "en", q: input.q }).toString();
          try {
            const res = await fetch(url, { headers: { "User-Agent": "Slainte/1.0 (+https://tryslainte.ie)" } });
            if (!res.ok) {
              console.error(`place search failed [${res.status}]: ${(await res.text()).slice(0, 300)}`);
              return { places: [], ok: false };
            }
            const rows = (await res.json()) as { name?: unknown; display_name?: unknown; lat?: unknown; lon?: unknown }[];
            const places = (Array.isArray(rows) ? rows : []).flatMap((r) => {
              const lat = Number(r.lat);
              const lng = Number(r.lon);
              const full = typeof r.display_name === "string" ? r.display_name : "";
              const name = (typeof r.name === "string" && r.name) || full.split(",")[0] || "";
              if (!name || !Number.isFinite(lat) || !Number.isFinite(lng)) return [];
              const detail = full.split(",").slice(1, 3).map((s) => s.trim()).filter(Boolean).join(", ");
              return [{ name: name.slice(0, 80), detail: detail.slice(0, 120), lat, lng }];
            });
            return { places, ok: true };
          } catch (e) {
            console.error("place search failed", e);
            return { places: [], ok: false };
          }
        },
      }),
    ),
  },
});
