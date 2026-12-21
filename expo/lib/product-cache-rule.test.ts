import { expect, test } from "bun:test";

import { keepNewest } from "./product-cache-rule";

test("the oldest product drops out once the phone holds more than the limit", () => {
  const kept = keepNewest({ a: { at: 1 }, b: { at: 3 }, c: { at: 2 } }, 2);
  expect(Object.keys(kept).sort()).toEqual(["b", "c"]);
});

test("nothing is dropped under the limit", () => {
  const all = { a: { at: 1 }, b: { at: 2 } };
  expect(keepNewest(all, 2)).toBe(all);
});
