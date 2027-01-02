import assert from "node:assert/strict";
import { test } from "node:test";

import { dayNotesBlock, dayOwed, irishDayStart, tidyNote, todaysMessages, transcript } from "./chatDays";

test("a day starts at midnight in Ireland, winter and summer", () => {
  assert.equal(irishDayStart("2027-01-02").toISOString(), "2027-01-02T00:00:00.000Z");
  assert.equal(irishDayStart("2027-07-02").toISOString(), "2027-07-01T23:00:00.000Z");
});

test("a note is owed only for an earlier day newer than the last note", () => {
  assert.equal(dayOwed(null, null), null);
  assert.equal(dayOwed("2027-01-01T20:00:00Z", null), "2027-01-01");
  assert.equal(dayOwed("2027-01-01T20:00:00Z", "2026-12-30"), "2027-01-01");
  assert.equal(dayOwed("2027-01-01T20:00:00Z", "2027-01-01"), null);
  // 23:30 UTC in July is already the next day in Ireland.
  assert.equal(dayOwed("2027-07-01T23:30:00Z", "2027-07-01"), "2027-07-02");
});

test("once earlier days are noted the model gets today's messages only", () => {
  const recent = [{ created_at: "2027-01-02T09:00:00Z", id: 3 }, { created_at: "2027-01-01T21:00:00Z", id: 2 }, { created_at: "2027-01-01T20:00:00Z", id: 1 }];
  assert.deepEqual(todaysMessages(recent, "2027-01-02", null).map((m) => m.id), [3]);
});

test("while a note is still owed nothing is dropped", () => {
  const recent = [{ created_at: "2027-01-02T09:00:00Z", id: 3 }, { created_at: "2027-01-01T21:00:00Z", id: 2 }];
  assert.deepEqual(todaysMessages(recent, "2027-01-02", "2027-01-01").map((m) => m.id), [3, 2]);
});

test("notes are given oldest first, and none means no block", () => {
  assert.equal(dayNotesBlock([]), "");
  const block = dayNotesBlock([{ day: "2027-01-01", note: "Made a Tesco list." }, { day: "2026-12-30", note: "Set a 2,200 kcal target." }]);
  assert.ok(block.indexOf("2026-12-30") < block.indexOf("2027-01-01"));
});

test("the transcript names each side and the saved note carries no dashes", () => {
  assert.equal(transcript([{ role: "user", content: "Hi\nthere" }, { role: "assistant", content: "Hello" }]), "Person: Hi there\nSláinte: Hello");
  assert.equal(tidyNote("Wanted lunches — made a list.\n Done."), "Wanted lunches , made a list. Done.");
});
