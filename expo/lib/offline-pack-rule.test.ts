import { expect, test } from "bun:test";

import { bandFor } from "../../src/services/score/thresholds";
import { findInPack, isPack, PACK_HEADER, packBand } from "./offline-pack-rule";

const pack = `${PACK_HEADER}\n0049000000443\t18\tCola\tCoca-Cola\n5099077000109\t72\tBrown Bread\tBrennans\n5391500000014\t60\tCrisps\t\n`;

test("a scanned barcode finds its own product and nothing close to it", () => {
  expect(findInPack(pack, "5099077000109")).toEqual({ barcode: "5099077000109", name: "Brown Bread", brand: "Brennans", score: 72, band: "Good" });
  expect(findInPack(pack, "5391500000014")?.brand).toBeNull();
  expect(findInPack(pack, "509907700010")).toBeNull();
  expect(findInPack(pack, "99077000109")).toBeNull();
  expect(findInPack(pack, "")).toBeNull();
});

test("a US pack scanned without its leading 0 is the same product", () => {
  expect(findInPack(pack, "049000000443")?.score).toBe(18);
});

test("every score lands in the site's own band", () => {
  for (let score = 0; score <= 100; score += 1) expect(packBand(score) as string).toBe(bandFor(score).band);
});

test("a half-downloaded pack is refused", () => {
  expect(isPack(pack)).toBe(true);
  expect(isPack(pack.slice(0, -4))).toBe(false);
  expect(isPack("<html>Not found</html>\n")).toBe(false);
});
