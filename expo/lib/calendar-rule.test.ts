import { expect, test } from "bun:test";

import { mergeStepDays, monthGrid, parseStepDays, recentDays, shiftMonth, shortSteps, weekOfSteps } from "./calendar-rule";

test("a month page starts on Monday and holds whole weeks", () => {
  // 1 December 2026 is a Tuesday; the month ends on a Thursday.
  const weeks = monthGrid(2026, 11);
  expect(weeks.length).toBe(5);
  expect(weeks.every((w) => w.length === 7)).toBe(true);
  expect(weeks[0]?.[0]).toEqual({ key: "2026-11-30", day: 30, inMonth: false });
  expect(weeks[0]?.[1]).toEqual({ key: "2026-12-01", day: 1, inMonth: true });
  expect(weeks[4]?.[6]).toEqual({ key: "2027-01-03", day: 3, inMonth: false });
  // February 2027 starts on a Monday and fills four weeks exactly.
  expect(monthGrid(2027, 1).length).toBe(4);
});

test("moving a month crosses the year", () => {
  expect(shiftMonth(2026, 11, 1)).toEqual({ year: 2027, month: 0 });
  expect(shiftMonth(2027, 0, -1)).toEqual({ year: 2026, month: 11 });
});

test("steps are shortened for a calendar cell", () => {
  expect(shortSteps(850)).toBe("850");
  expect(shortSteps(8235)).toBe("8.2k");
  expect(shortSteps(5000)).toBe("5k");
  expect(shortSteps(12499)).toBe("12k");
});

test("the last days end now for today and at midnight for earlier days", () => {
  const now = new Date(2026, 11, 31, 9, 30);
  const days = recentDays(now, 3);
  expect(days.map((d) => d.key)).toEqual(["2026-12-31", "2026-12-30", "2026-12-29"]);
  expect(days[0]?.to).toBe(now);
  expect(days[1]?.to.getTime()).toBe(new Date(2026, 11, 31).getTime());
});

test("a day keeps its highest step count, and only days are read back", () => {
  expect(mergeStepDays({ "2026-12-30": 9000 }, { "2026-12-30": 4000, "2026-12-31": 8235.7 })).toEqual({ "2026-12-31": 8235, "2026-12-30": 9000 });
  expect(parseStepDays('{"2026-12-31":8235,"bad":3,"2026-12-30":"x"}')).toEqual({ "2026-12-31": 8235 });
  expect(parseStepDays("nonsense")).toEqual({});
});

test("the agent is sent the last seven counted days, newest first, and nothing when there are none", () => {
  const now = new Date(2027, 0, 1, 21, 0);
  const sent = weekOfSteps({ "2027-01-01": 6420.7, "2026-12-30": 9000, "2026-12-20": 12000 }, 10000, now);
  expect(sent).toEqual({ goal: 10000, days: [{ day: "2027-01-01", steps: 6420 }, { day: "2026-12-30", steps: 9000 }] });
  expect(weekOfSteps({ "2026-12-20": 12000 }, 10000, now)).toBeUndefined();
});
