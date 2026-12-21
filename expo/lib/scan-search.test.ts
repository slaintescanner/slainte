import { expect, test } from "bun:test";

import { matchesText } from "./scan-search";

const scan = "Builín Blasta Smoked Onion Mayo Janet's Country Fayre 5391546010109";

test("accents and apostrophes do not have to be typed", () => {
  expect(matchesText(scan, "builin")).toBe(true);
  expect(matchesText(scan, "janets")).toBe(true);
  expect(matchesText(scan, "Janet’s fayre")).toBe(true);
});

test("a slipped letter in a longer word still finds the scan", () => {
  expect(matchesText(scan, "smokd onoin")).toBe(true);
  expect(matchesText(scan, "contry")).toBe(true);
});

test("a short word must match as typed, and a different word never matches", () => {
  expect(matchesText(scan, "maya")).toBe(false);
  expect(matchesText(scan, "ketchup")).toBe(false);
  expect(matchesText(scan, "smoked ketchup")).toBe(false);
});

test("part of a word or of the barcode still matches", () => {
  expect(matchesText(scan, "blas")).toBe(true);
  expect(matchesText(scan, "53915460")).toBe(true);
});
