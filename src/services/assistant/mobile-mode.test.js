import assert from "node:assert/strict";
import { mock, test } from "bun:test";

// Exercise the original-chat operation without sending messages or changing stored data.
let send;
let sentOptions;
mock.module("@tanstack/react-router", () => ({ createFileRoute: () => (route) => route }));
mock.module("@/lib/api-route", () => ({
  apiHandlers: (...operations) => operations,
  apiGet: (operation) => operation,
  apiDelete: (operation) => operation,
  apiPost: (operation) => {
    send = operation.handler;
    return operation;
  },
  apiError: (status, message) => new Error(`${status}: ${message}`),
}));
mock.module("@/services/membership.server", () => ({ membershipFor: async () => ({ isMember: true, isAdmin: false }) }));
mock.module("@/services/aiConsent.server", () => ({ requireAiConsent: async () => {} }));
mock.module("@/integrations/supabase/client.server", () => ({ supabaseAdmin: {} }));
mock.module("@/services/assistant/assistant.server", () => ({
  AssistantLimit: class extends Error {},
  AssistantUnavailable: class extends Error {},
  askAssistant: async (_client, _admin, _user, _text, options) => {
    sentOptions = options;
    return { text: "Checked without a real AI request" };
  },
}));
await import("../../routes/api/public/app.assistant");

test("older member builds keep text answers when cards are absent or off", async () => {
  assert.ok(send);
  for (const input of [{ text: "Give me a recipe" }, { text: "Give me a workout", cards: false }]) {
    await send({ input, supabase: {}, userId: "member" });
    assert.equal(sentOptions?.v2, false);
    assert.equal(sentOptions?.recipeCards, false);
  }
});

test("card-capable member builds receive Agent 2.0 without an admin role", async () => {
  assert.ok(send);
  await send({ input: { text: "Give me a recipe", cards: true }, supabase: {}, userId: "member" });
  assert.equal(sentOptions?.v2, true);
  assert.equal(sentOptions?.recipeCards, true);
});