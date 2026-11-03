import { test } from "node:test";
import { strict as assert } from "node:assert";
import { HEALTH_HALO_SCORES } from "./journal-health-halo-scores";
import { meetsFoodMinimumData, calculateFoodScore } from "@/services/score/foodScore";

test("matched butter examples use a complete declared panel and never an Excellent rating", () => {
  const items = HEALTH_HALO_SCORES["pack-43"]?.items;
  assert.ok(items?.length);
  for (const { product } of items) {
    assert.equal(meetsFoodMinimumData(product), true);
    assert.ok(calculateFoodScore(product).score < 75);
  }
  const butter = items.find(({ product }) => product.barcode === "5011038004545")?.product;
  assert.ok(butter);
  assert.equal(butter.nutriments.saturatedFat100g, 53);
  assert.equal(butter.nutriments.salt100g, 1.8);
});

test("conflicting and unidentified pack records are not assigned editorial scores", () => {
  const codes = Object.values(HEALTH_HALO_SCORES).flatMap(({ items }) => items.map(({ product }) => product.barcode));
  assert.equal(codes.includes("4088600559735"), false);
  assert.equal(codes.includes("4056489920052"), false);
  assert.equal(codes.includes("5011059000014"), false);
});