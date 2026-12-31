import { expect, test } from "bun:test";

import { NOT_SOLD_HERE, soldHere } from "./offer-place";

test("only the iPhone app offers the purchase", () => {
  expect(soldHere("ios")).toBe(true);
  expect(soldHere("android")).toBe(false);
  expect(soldHere("web")).toBe(false);
});

test("the note off iPhone points nowhere else to buy", () => {
  const copy = `${NOT_SOLD_HERE.title} ${NOT_SOLD_HERE.body}`;
  expect(copy).toBe("Sláinte+ purchases are not available here yet. Already a member? Your access is available when you sign in.");
  expect(copy).not.toMatch(/iPhone|Apple|website|http/i);
});
