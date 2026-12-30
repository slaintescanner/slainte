import { expect, test } from "bun:test";

import { inTime, TooSlow } from "./in-time";

test("an answer in time is passed on, and so is its own error", async () => {
  expect(await inTime(Promise.resolve(7), 50)).toBe(7);
  expect(inTime(Promise.reject(new Error("no")), 50)).rejects.toThrow("no");
});

test("a request that never answers is given up on", () => {
  expect(inTime(new Promise(() => {}), 10)).rejects.toBeInstanceOf(TooSlow);
});
