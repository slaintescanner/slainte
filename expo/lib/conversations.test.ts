import { expect, test } from "bun:test";

import { chatGroups, chatWhen, withChat, withoutChat, type ChatEntry } from "./conversations";

const chat = (id: string, over: Partial<ChatEntry> = {}): ChatEntry => ({ id, title: id, pinned: false, archived: false, lastMessageAt: null, createdAt: "2027-01-01T09:00:00Z", ...over });

test("pinned, recent and archived conversations are kept apart, newest message first", () => {
  const groups = chatGroups([
    chat("old", { lastMessageAt: "2027-01-01T10:00:00Z" }),
    chat("pin", { pinned: true }),
    chat("gone", { archived: true, pinned: true }),
    chat("new", { lastMessageAt: "2027-01-02T10:00:00Z" }),
  ]);
  expect(groups.pinned.map((c) => c.id)).toEqual(["pin"]);
  expect(groups.recent.map((c) => c.id)).toEqual(["new", "old"]);
  expect(groups.archived.map((c) => c.id)).toEqual(["gone"]);
});

test("a changed conversation replaces its row and a new one goes first", () => {
  const list = [chat("a"), chat("b")];
  expect(withChat(list, chat("b", { title: "Renamed" })).map((c) => c.title)).toEqual(["a", "Renamed"]);
  expect(withChat(list, chat("c")).map((c) => c.id)).toEqual(["c", "a", "b"]);
});

test("deleting one conversation leaves every other one", () => {
  expect(withoutChat([chat("a"), chat("b"), chat("c")], "b").map((c) => c.id)).toEqual(["a", "c"]);
});

test("a row says when its conversation last had a message", () => {
  const now = new Date(2027, 0, 2, 14);
  expect(chatWhen(chat("a"), now)).toBe("Nothing asked yet");
  expect(chatWhen(chat("a", { lastMessageAt: new Date(2027, 0, 2, 9).toISOString() }), now)).toBe("Today");
  expect(chatWhen(chat("a", { lastMessageAt: new Date(2027, 0, 1, 23).toISOString() }), now)).toBe("Yesterday");
});
