import { expect, test } from "bun:test";

import { chatRows, dayLabel } from "./chat-days";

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
