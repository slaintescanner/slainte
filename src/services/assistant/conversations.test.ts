import assert from "node:assert/strict";
import { test } from "node:test";

import { cleanTitle, inConversationOrder, isConversationId, mayUseConversations, titleFrom } from "./conversations";

test("names a conversation from the first question", () => {
  assert.equal(titleFrom("What's for dinner?"), "What's for dinner?");
  assert.equal(titleFrom("  Plan my workout.  "), "Plan my workout");
  assert.equal(titleFrom("\n\nMake me a SuperValu shopping list for five high protein lunches this week"), "Make me a SuperValu shopping list for five…");
  assert.equal(titleFrom("   "), "New chat");
});

test("cleans a typed name", () => {
  assert.equal(cleanTitle("  Weekly \n shop  "), "Weekly shop");
  assert.equal(cleanTitle("   "), null);
  assert.equal(cleanTitle("x".repeat(200))?.length, 60);
});

test("puts pinned first, then the latest message, then archived", () => {
  const c = (id: string, over: Partial<{ pinnedAt: string; archivedAt: string; lastMessageAt: string }>) => ({
    id,
    pinnedAt: over.pinnedAt ?? null,
    archivedAt: over.archivedAt ?? null,
    lastMessageAt: over.lastMessageAt ?? null,
    createdAt: "2027-01-01T00:00:00Z",
  });
  const order = inConversationOrder([
    c("old", { lastMessageAt: "2027-01-01T10:00:00Z" }),
    c("archived-pinned", { pinnedAt: "2027-01-02T12:00:00Z", archivedAt: "2027-01-02T13:00:00Z" }),
    c("new", { lastMessageAt: "2027-01-02T10:00:00Z" }),
    c("pin-early", { pinnedAt: "2027-01-01T08:00:00Z", lastMessageAt: "2027-01-02T11:00:00Z" }),
    c("pin-late", { pinnedAt: "2027-01-02T08:00:00Z" }),
    c("empty", {}),
  ]).map((x) => x.id);
  assert.deepEqual(order, ["pin-late", "pin-early", "new", "old", "empty", "archived-pinned"]);
});

test("opens for every member and for nobody else", () => {
  assert.equal(mayUseConversations({ isMember: true, isAdmin: true }), true);
  assert.equal(mayUseConversations({ isMember: true, isAdmin: false }), true);
  assert.equal(mayUseConversations({ isMember: false, isAdmin: false }), false);
});

test("recognises a conversation id and nothing else", () => {
  assert.equal(isConversationId("306acf36-2f2e-46aa-bae6-e25501dab3be"), true);
  assert.equal(isConversationId("306acf36-2f2e-46aa-bae6-e25501dab3be' or 1=1"), false);
  assert.equal(isConversationId("original"), false);
});
