import { createFileRoute } from "@tanstack/react-router";
import { z } from "zod/v4";

import { apiDelete, apiError, apiGet, apiHandlers, apiPost } from "@/lib/api-route";
import { AssistantMessage, AssistantSteps } from "@/lib/api-schemas/assistant";

// The Sláinte agent on the phone: the member's saved chat, one reply per message, and a way to clear it.
export const Route = createFileRoute("/api/public/app/assistant")({
  server: {
    handlers: apiHandlers(
      apiGet({
        name: "getAssistantChat",
        output: z.object({ messages: z.array(AssistantMessage) }),
        handler: async ({ supabase, userId }) => {
          const { membershipFor } = await import("@/services/membership.server");
          if (!(await membershipFor(supabase, userId)).isMember) throw apiError(403, "Members only");
          const { assistantHistory } = await import("@/services/assistant/assistant.server");
          return { messages: await assistantHistory(supabase) };
        },
      }),
      apiPost({
        name: "sendAssistantMessage",
        // `steps` and `cards` are optional so builds from before them keep working. `cards` says this
        // build can show a recipe card; without it a recipe is written out in the reply as before.
        input: z.object({ text: z.string().trim().min(1).max(2000), steps: AssistantSteps.optional(), cards: z.boolean().optional() }),
        output: z.object({ reply: AssistantMessage }),
        handler: async ({ input, supabase, userId }) => {
          const { membershipFor } = await import("@/services/membership.server");
          const membership = await membershipFor(supabase, userId);
          if (!membership.isMember) throw apiError(403, "Members only");
          // The message, memory and scans go to an outside AI service, unless the person switched that off in Settings.
          const { requireAiConsent } = await import("@/services/aiConsent.server");
          await requireAiConsent(supabase, userId, "agent");
          const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
          const { askAssistant, AssistantLimit, AssistantUnavailable } = await import("@/services/assistant/assistant.server");
          try {
            return { reply: await askAssistant(supabase, supabaseAdmin, userId, input.text, { v2: membership.isAdmin === true, recipeCards: input.cards === true, steps: input.steps }) };
          } catch (error) {
            // 429 is the daily allowance, which the phone explains in its own words.
            if (error instanceof AssistantLimit) throw apiError(429, "Daily limit reached");
            if (error instanceof AssistantUnavailable) throw apiError(503, "Assistant unavailable");
            throw error;
          }
        },
      }),
      apiDelete({
        name: "clearAssistantChat",
        input: z.object({ memory: z.boolean().optional() }),
        output: z.object({ cleared: z.boolean() }),
        handler: async ({ input, supabase, userId }) => {
          const { clearAssistant } = await import("@/services/assistant/assistant.server");
          await clearAssistant(supabase, userId, input.memory === true);
          return { cleared: true };
        },
      }),
    ),
  },
});
