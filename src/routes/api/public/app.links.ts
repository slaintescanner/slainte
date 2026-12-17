import { createFileRoute } from "@tanstack/react-router";
import { z } from "zod/v4";

import { apiGet, apiHandlers } from "@/lib/api-route";

// The site pages the phone app opens for people: fixed public pages, no data.
export const Route = createFileRoute("/api/public/app/links")({
  server: {
    handlers: apiHandlers(
      apiGet({
        name: "getAppLinks",
        public: true,
        output: z.object({ privacy: z.string(), terms: z.string(), contact: z.string(), methodology: z.string(), resetPassword: z.string() }),
        handler: () => {
          const origin = (process.env["LOVABLE_SITE_URL"] ?? "https://tryslainte.ie").replace(/\/$/, "");
          return {
            privacy: `${origin}/privacy`,
            terms: `${origin}/terms`,
            contact: `${origin}/contact`,
            methodology: `${origin}/methodology`,
            resetPassword: `${origin}/reset-password`,
          };
        },
      }),
    ),
  },
});
