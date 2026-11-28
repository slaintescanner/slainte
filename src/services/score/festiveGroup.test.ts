import { test } from "node:test";
import { strict as assert } from "node:assert";
import type { Product } from "@/services/products/types";
import { calculateFoodScore } from "./foodScore";
import { reviewedFestiveCeiling } from "./festiveGroup";

const packs = [
  ["5901986036562", "Stitch Disney Advent", 446, 19, 4.1, 33],
  ["5010775205024", "Nomo Advent Calendar", 563, 33, 20, 29],
  ["5000159532761", "Mars Selection Box", 493, 49, 14, 24],
  ["8445292432764", "KitKat F1 Collection Selection Box", 503, 49.4, 13.8, 24],
  ["5000159567022", "Celebrations Advent Calendar", 495, 55, 14, 23],
  ["5025820009304", "Reese's Peanut Butter Selection Box", 533, 53, 10, 23],
  ["8000500469507", "Ferrero Rocher Advent Calendar", 569, 51.4, 20.5, 22],
  ["7622202315732", "Cadbury Dairy Milk Selection Box", 534, 56, 18, 22],
  ["8445291764217", "Nestlé Selection Box", 530, 56.7, 17.7, 22],
  ["8000500237601", "Kinder Advent Calendar", 566, 53.3, 22.6, 21],
  ["5010478645172", "Swizzels Sweet Shop Favourites", 400, 80.3, 2.8, 19],
] as const;

for (const [barcode, name, calories, sugar, saturatedFat, expected] of packs) {
  test(`${name} scores ${expected} in the approved group`, () => {
    const palmFree = barcode === "5901986036562" || barcode === "5010775205024";
    const product: Product = {
      id: barcode, barcode, name, category: "sweets", source: "test", organic: false,
      additives: [], ingredientsText: palmFree ? "Sugar, cocoa butter, rice flour" : "Sugar, cocoa butter, palm fat",
      nutriments: { energyKcal100g: calories, sugars100g: sugar, saturatedFat100g: saturatedFat,
        salt100g: 0.1, protein100g: 6, labels: palmFree ? ["en:no-palm-oil"] : [] },
    };
    assert.equal(calculateFoodScore(product).score, expected);
  });
}

test("an unreviewed pack keeps its existing ceiling even with identical nutrition", () => {
  const product: Product = { id: "other", barcode: "other", name: "Other Advent Calendar",
    category: "sweets", source: "test", organic: false, additives: [],
    nutriments: { energyKcal100g: 566, sugars100g: 53.3, saturatedFat100g: 22.6 } };
  assert.equal(reviewedFestiveCeiling(product, 24), 24);
});

test("missing nutrition does not create a new group score", () => {
  const product: Product = { id: "kinder", barcode: "8000500237601", name: "Kinder Advent Calendar",
    source: "test", organic: false, additives: [], nutriments: {} };
  assert.equal(reviewedFestiveCeiling(product, 24), 24);
});