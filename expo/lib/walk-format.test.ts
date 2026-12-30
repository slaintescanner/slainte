import { expect, test } from "bun:test";

import { dayText, defaultTitle, kmText, minutesText, paceText, stepsText } from "./walk-format";

test("walking figures read the way people say them", () => {
  expect(kmText(12_440)).toBe("12.4 km");
  expect(kmText(0)).toBe("0 km");
  expect(stepsText(45_200)).toBe("59,318");
  expect(stepsText(0)).toBe("0");
  expect(paceText(1092, 1520)).toBe("11:58 /km");
  expect(paceText(30, 20)).toBe("–");
  expect(minutesText(3360)).toBe("56 min");
  expect(minutesText(4320)).toBe("1 h 12 min");
});

test("a walk is named by where and when, and dated by how long ago", () => {
  expect(defaultTitle("Kilkee", new Date(2026, 11, 28, 15, 0).getTime())).toBe("Kilkee afternoon walk");
  expect(defaultTitle(null, new Date(2026, 11, 28, 8, 0).getTime())).toBe("Morning walk");
  const now = new Date(2026, 11, 28, 20, 0);
  expect(dayText(new Date(2026, 11, 28, 9, 0).toISOString(), now)).toBe("Today");
  expect(dayText(new Date(2026, 11, 27, 23, 0).toISOString(), now)).toBe("Yesterday");
  expect(dayText(new Date(2026, 11, 24, 9, 0).toISOString(), now)).toBe("24 Dec");
});
