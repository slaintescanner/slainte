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

test("all reviewed examples pass the scanner minimum-data gate", () => {
  const items = Object.values(HEALTH_HALO_SCORES).flatMap(({ items }) => items);
  assert.equal(items.length, 19);
  for (const { product } of items) {
    assert.equal(meetsFoodMinimumData(product), true, product.name);
    const result = calculateFoodScore(product);
    assert.ok(Number.isFinite(result.score), product.name);
    assert.ok(result.score >= 0 && result.score <= 100, product.name);
  }
});

test("checked source panels preserve raw and cooked basis without inventing nutrients", () => {
  const raw = HEALTH_HALO_SCORES["pack-41"]?.items[0]?.product;
  assert.equal(raw?.nutriments.protein100g, 24);
  assert.equal(raw?.nutriments.salt100g, 0.15);
  const cooked = HEALTH_HALO_SCORES["pack-42"]?.items[0];
  assert.equal(cooked?.serving, "111 g");
  assert.equal(cooked?.product.nutriments.salt100g, 2);
  const sourdough = HEALTH_HALO_SCORES["pack-40"]?.items.find(({ product }) => product.id === "journal-halo-sourdough");
  assert.equal(sourdough?.product.nutriments.fibre100g, 4.1);
  assert.equal(sourdough?.product.nutriments.salt100g, 1.52);
  const innocent = HEALTH_HALO_SCORES["pack-44"]?.items.find(({ product }) => product.brand === "Innocent");
  assert.equal(innocent?.product.nutriments.fibre100g, undefined);
});