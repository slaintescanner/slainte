import { test } from "node:test";
import assert from "node:assert/strict";
import { filterScansByQuery } from "./scanSearch";
import type { ScanRecord } from "./types";

const scans: ScanRecord[] = [
  {
    id: "1",
    barcode: "111",
    productName: "Crunchy Peanut Protein Balls",
    brand: "OAC Snacks",
    createdAt: "2026-12-01",
  },
  {
    id: "2",
    barcode: "222",
    productName: "Organic Gluten Free Porridge",
    brand: "The Merry Mill",
    createdAt: "2026-12-02",
  },
  {
    id: "3",
    barcode: "333",
    productName: "Tomato Ketchup",
    brand: "Heinz",
    createdAt: "2026-12-03",
  },
  {
    id: "4",
    barcode: "444",
    productName: "Caviar Illumination Night Cream",
    createdAt: "2026-12-04",
  },
  {
    id: "5",
    barcode: "555",
    productName: "Smoked Rainbow Trout",
    brand: "Goatsbridge",
    createdAt: "2026-12-05",
  },
];

const ids = (query: string) => filterScansByQuery(scans, query).map((scan) => scan.id);

test("a search finds a scan by a word from its name", () => {
  assert.deepEqual(ids("ketchup"), ["3"]);
});

test("a search finds a scan by its brand", () => {
  assert.deepEqual(ids("merry"), ["2"]);
});

test("every word must match, in any order", () => {
  assert.deepEqual(ids("peanut crunchy"), ["1"]);
});

test("letter case does not matter", () => {
  assert.deepEqual(ids("HEINZ"), ["3"]);
});

test("a word that matches nothing returns nothing", () => {
  assert.deepEqual(ids("ketchup organic"), []);
});

test("a blank search returns nothing", () => {
  assert.deepEqual(ids("   "), []);
  assert.deepEqual(ids(""), []);
});

test("a scan with no brand is still searchable", () => {
  assert.deepEqual(ids("night cream"), ["4"]);
});

test("a word only matches the start of a word, not the middle of one", () => {
  assert.deepEqual(ids("oats"), []);
});

test("typing the start of a word is enough", () => {
  assert.deepEqual(ids("ketch"), ["3"]);
});

test("a hyphen in the search does not stop a match", () => {
  assert.deepEqual(ids("gluten-free porridge"), ["2"]);
});
