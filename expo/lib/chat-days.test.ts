import { expect, test } from "bun:test";

import { chatDays, chatRows, dayLabel } from "./chat-days";

const now = new Date(2027, 0, 2, 12, 0);
const at = (day: number, hour: number) => new Date(2027, 0, day, hour).toISOString();
const chat = [
  { id: "a", at: new Date(2026, 11, 31, 18).toISOString() },
  { id: "b", at: at(1, 9) },
  { id: "c", at: at(1, 21) },
  { id: "d", at: at(2, 8) },
  { id: "e", at: at(2, 11) },
];

test("the chat opens on today and counts what waits in earlier days", () => {
  const { rows, earlier } = chatRows(chat, now, false);
  expect(rows.map((r) => r.id)).toEqual(["d", "e"]);
  expect(earlier).toBe(3);
});

test("a new day starts empty, with yesterday one tap away", () => {
  const { rows, earlier } = chatRows(chat.slice(0, 3), now, false);
  expect(rows).toEqual([]);
  expect(earlier).toBe(3);
});

test("earlier days show under their own headings, oldest first", () => {
  const { rows } = chatRows(chat, now, true);
  // The date's punctuation is the phone's own, so only its words are held.
  expect(rows.map((r) => (r.kind === "day" ? r.label.replace(",", "") : r.id))).toEqual(["Thursday 31 December", "a", "Yesterday", "b", "c", "Today", "d", "e"]);
});

test("days are named the way people say them", () => {
  expect(dayLabel("2027-01-02", now)).toBe("Today");
  expect(dayLabel("2027-01-01", now)).toBe("Yesterday");
});

test("the menu lists only days that hold real messages, newest first", () => {
  const now = new Date(2027, 0, 2, 14, 0);
  const at = (d: number, h: number) => new Date(2027, 0, d, h).toISOString();
  const messages = [
    { id: "a", role: "user", text: "Plan   my\nweekly shop", at: new Date(2026, 11, 30, 9).toISOString() },
    { id: "b", role: "assistant", text: "Here you go", at: new Date(2026, 11, 30, 9, 1).toISOString() },
    { id: "c", role: "assistant", text: "Morning", at: at(1, 8) },
    { id: "d", role: "user", text: "x".repeat(200), at: at(1, 9) },
    { id: "e", role: "user", text: "What's for dinner?", at: at(2, 13) },
  ];
  const { today, earlier } = chatDays(messages, now);
  expect(today).toBe(1);
  expect(earlier.map((d) => d.label)).toEqual(["Yesterday", dayLabel("2026-12-30", now)]);
  expect(earlier.map((d) => d.count)).toEqual([2, 2]);
  expect(earlier[1]?.preview).toBe("Plan my weekly shop");
  expect(earlier[0]?.preview.length).toBe(64);
});

test("an empty chat gives the menu no days at all", () => {
  expect(chatDays([], new Date(2027, 0, 2))).toEqual({ today: 0, earlier: [] });
});

test("a message dated ahead of the phone's clock counts as today", () => {
  const now = new Date(2027, 0, 2, 23, 59);
  expect(chatDays([{ role: "user", text: "hi", at: new Date(2027, 0, 3, 0, 5).toISOString() }], now)).toEqual({ today: 1, earlier: [] });
});
