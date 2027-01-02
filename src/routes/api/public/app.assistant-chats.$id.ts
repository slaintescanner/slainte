import { createFileRoute } from "@tanstack/react-router";
import { z } from "zod/v4";

import { apiDelete, apiError, apiGet, apiHandlers, apiPatch, apiPost } from "@/lib/api-route";
import { AssistantMessage, AssistantSteps } from "@/lib/api-schemas/assistant";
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

// One saved conversation: its messages, a new message in it, renaming, pinning, archiving and deleting it.
// The id is only ever looked up together with the signed-in person, so someone else's id answers 404.
export const Route = createFileRoute("/api/public/app/assistant-chats/$id")({
  server: {
    handlers: apiHandlers(
      apiGet({
        name: "getConversation",
        input: z.object({ id: z.string() }),
        output: z.object({
          conversation: AssistantConversation,
          messages: z.array(AssistantMessage),
        }),
        handler: async ({ input, supabase, userId }) =>
          answered(async () => {
            const { conversationGate, conversationMessages, mustFindConversation, toConversation } =
              await import("@/services/assistant/conversations.server");
            await conversationGate(supabase, userId);
            const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
            const found = await mustFindConversation(supabaseAdmin, userId, input.id);
            return {
              conversation: toConversation(found),
              messages: await conversationMessages(supabaseAdmin, userId, found.id),
            };
          }),
      }),
      apiPost({
        name: "sendConversationMessage",
        input: z.object({
          id: z.string(),
          text: z.string().trim().min(1).max(2000),
          steps: AssistantSteps.optional(),
          cards: z.boolean().optional(),
        }),
        output: z.object({ reply: AssistantMessage, conversation: AssistantConversation }),
        handler: async ({ input, supabase, userId }) =>
          answered(async () => {
            const { conversationGate, mustFindConversation, noteReply } =
              await import("@/services/assistant/conversations.server");
            await conversationGate(supabase, userId);
            // The same switch as the original chat: off in Settings means nothing is sent on.
            const { requireAiConsent } = await import("@/services/aiConsent.server");
            await requireAiConsent(supabase, userId, "agent");
            const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
            const found = await mustFindConversation(supabaseAdmin, userId, input.id);
            if (found.archived_at) throw apiError(409, "Conversation is archived");
            const { askAssistant, AssistantLimit, AssistantUnavailable } =
              await import("@/services/assistant/assistant.server");
            const { conversationChat } = await import("@/services/assistant/chatStore.server");
            try {
              // The same agent, memory, scans and daily allowance; only the messages and day notes are this conversation's own.
              const reply = await askAssistant(supabase, supabaseAdmin, userId, input.text, {
                v2: true,
                recipeCards: input.cards === true,
                steps: input.steps,
                chat: conversationChat(supabaseAdmin, userId, found.id),
              });
              return {
                reply,
                conversation: await noteReply(supabaseAdmin, userId, found, input.text, reply.at),
              };
            } catch (error) {
              if (error instanceof AssistantLimit) throw apiError(429, "Daily limit reached");
              if (error instanceof AssistantUnavailable)
                throw apiError(503, "Assistant unavailable");
              throw error;
            }
          }),
      }),
      apiPatch({
        name: "updateConversation",
        input: z.object({
          id: z.string(),
          title: z.string().max(200).optional(),
          pinned: z.boolean().optional(),
          archived: z.boolean().optional(),
        }),
        output: z.object({ conversation: AssistantConversation }),
        handler: async ({ input, supabase, userId }) =>
          answered(async () => {
            const { conversationGate, changeConversation, mustFindConversation } =
              await import("@/services/assistant/conversations.server");
            await conversationGate(supabase, userId);
            const { cleanTitle } = await import("@/services/assistant/conversations");
            const title = input.title === undefined ? undefined : cleanTitle(input.title);
            if (title === null) throw apiError(400, "A name is needed");
            const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
            const found = await mustFindConversation(supabaseAdmin, userId, input.id);
            return {
              conversation: await changeConversation(supabaseAdmin, userId, found.id, {
                title,
                pinned: input.pinned,
                archived: input.archived,
              }),
            };
          }),
      }),
      apiDelete({
        name: "deleteConversation",
        input: z.object({ id: z.string() }),
        output: z.object({ ok: z.boolean() }),
        handler: async ({ input, supabase, userId }) =>
          answered(async () => {
            const { conversationGate, mustFindConversation, removeConversation } =
              await import("@/services/assistant/conversations.server");
            await conversationGate(supabase, userId);
            const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
            const found = await mustFindConversation(supabaseAdmin, userId, input.id);
            return { ok: await removeConversation(supabaseAdmin, userId, found.id) };
          }),
      }),
    ),
  },
});
