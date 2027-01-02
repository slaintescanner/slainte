import { createFileRoute } from "@tanstack/react-router";
import { z } from "zod/v4";

import { apiError, apiGet, apiHandlers, apiPost } from "@/lib/api-route";
import { AssistantConversation } from "@/lib/api-schemas/conversations";

// Turns a refusal from the conversation service into the status it names.
async function answered<T>(run: () => Promise<T>): Promise<T> {
  try {
    return await run();
  } catch (error) {
    const { ConversationRefusal } = await import("@/services/assistant/conversations.server");
    if (error instanceof ConversationRefusal) throw apiError(error.status, error.message);
    throw error;
  }
}

// Saved conversations with the agent, beside the original chat (which stays on /assistant, untouched).
// Every operation checks who is signed in and that the feature is open to them before it reads anything.
export const Route = createFileRoute("/api/public/app/assistant-chats")({
  server: {
    handlers: apiHandlers(
      apiGet({
        name: "listConversations",
        output: z.object({ conversations: z.array(AssistantConversation) }),
        handler: async ({ supabase, userId }) =>
          answered(async () => {
            const { conversationGate, listConversations } =
              await import("@/services/assistant/conversations.server");
            await conversationGate(supabase, userId);
            const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
            return { conversations: await listConversations(supabaseAdmin, userId) };
          }),
      }),
      apiPost({
        name: "createConversation",
        input: z.object({}),
        output: z.object({ conversation: AssistantConversation }),
        handler: async ({ supabase, userId }) =>
          answered(async () => {
            const { conversationGate, openConversation } =
              await import("@/services/assistant/conversations.server");
            await conversationGate(supabase, userId);
            const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
            return { conversation: await openConversation(supabaseAdmin, userId) };
          }),
      }),
    ),
  },
});
