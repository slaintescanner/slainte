import { expect, test } from "bun:test";

import { swapSummary } from "./swap-summary";

test("the summary counts the swaps and averages their gain", () => {
  expect(swapSummary([85, 40, 55])).toBe("3 swaps, 60 points higher on average");
  expect(swapSummary([12])).toBe("1 swap, 12 points higher on average");
  expect(swapSummary([])).toBe("");
});
