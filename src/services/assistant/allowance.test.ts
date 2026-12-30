import { test } from "node:test";
import assert from "node:assert/strict";

import { DAILY_MESSAGES, irishDay } from "./allowance";

test("each person gets 30 agent messages a day", () => {
  assert.equal(DAILY_MESSAGES, 30);
});

test("the day turns at midnight in Ireland, summer time included", () => {
  assert.equal(irishDay(new Date("2026-12-30T23:59:00Z")), "2026-12-30");
  assert.equal(irishDay(new Date("2026-12-31T00:01:00Z")), "2026-12-31");
  assert.equal(irishDay(new Date("2026-07-01T23:30:00Z")), "2026-07-02");
});
