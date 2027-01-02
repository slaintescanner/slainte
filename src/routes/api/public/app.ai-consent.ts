import { createFileRoute } from "@tanstack/react-router";
import { z } from "zod/v4";

import { AiConsentState, AiPurpose } from "@/lib/ai-consent";
import { apiDelete, apiGet, apiHandlers, apiPost } from "@/lib/api-route";

// A person's AI processing switches for their photos, screenshots and agent messages: on unless
// they switch a use off in Settings. The routes that send anything check the same record themselves.
export const Route = createFileRoute("/api/public/app/ai-consent")({
  server: {
    handlers: apiHandlers(
      apiGet({
        name: "getAiConsent",
        output: AiConsentState,
        handler: async ({ supabase, userId }) => {
          const { aiConsentFor } = await import("@/services/aiConsent.server");
          return aiConsentFor(supabase, userId);
        },
      }),
      apiPost({
        name: "allowAiProcessing",
        /** `version` is sent by installed builds and no longer decides anything. */
        input: z.object({ purpose: AiPurpose, version: z.number().int().min(1) }),
        output: AiConsentState,
        handler: async ({ input, supabase, userId }) => {
          const { allowAi } = await import("@/services/aiConsent.server");
          return allowAi(supabase, userId, input.purpose);
        },
      }),
      apiDelete({
        name: "withdrawAiProcessing",
        /** One use, or every use when none is named. */
        input: z.object({ purpose: AiPurpose.optional() }),
        output: AiConsentState,
        handler: async ({ input, supabase, userId }) => {
          const { withdrawAi } = await import("@/services/aiConsent.server");
          return withdrawAi(supabase, userId, input.purpose);
        },
      }),
    ),
  },
});
