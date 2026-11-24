import { test } from "node:test";
import assert from "node:assert/strict";
import { resolveFoodCategory } from "./nutriScore2023";

test("bread with a plant based foods and beverages tag is not a drink", () => {
  assert.equal(resolveFoodCategory("wheat breads", ["plant based foods and beverages", "breads"]), "general");
});
test("steak and watercress are not drinks", () => {
  assert.equal(resolveFoodCategory("steak", ["watercress"]), "general");
});
test("soft drinks are still drinks", () => {
  assert.equal(resolveFoodCategory("carbonated drinks", ["plant based foods and beverages", "sodas"]), "beverage");
});
