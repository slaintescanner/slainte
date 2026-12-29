import { test } from "node:test";
import assert from "node:assert/strict";
import type { Product } from "@/services/products/types";
import { calculateFoodScore } from "./foodScore";
import { dynamicOneLiner, usesDynamicCopy } from "./dynamicCopy";

const oats: Product = {
  id: "t", barcode: "0000000000001", name: "Porridge Oats", brand: "Test Mill",
  ingredientsText: "100% Wholegrain Rolled Oats",
  nutriments: { energyKcal100g: 371, fat100g: 5.8, saturatedFat100g: 1, carbohydrates100g: 64, sugars100g: 0.9, fibre100g: 8.3, protein100g: 11, salt100g: 0.01 },
  additives: [], organic: false, source: "test", createdAt: "2026-12-03T09:00:00Z",
};

test("only products added after the cutoff use dynamic copy", () => {
  assert.equal(usesDynamicCopy(oats), true);
  assert.equal(usesDynamicCopy({ ...oats, createdAt: "2026-11-01T09:00:00Z" }), false);
  assert.equal(usesDynamicCopy({ ...oats, createdAt: "2026-11-01T09:00:00Z", lastScannedAt: "2026-12-03T09:00:00Z" }), true);
  assert.equal(usesDynamicCopy({ ...oats, createdAt: undefined }), false);
});

test("a single-ingredient food is described from its label", () => {
  const score = calculateFoodScore(oats);
  assert.equal(dynamicOneLiner(oats, score), "Just wholegrain rolled oats and nothing else.");
});

test("no label means no dynamic copy", () => {
  const bare = { ...oats, ingredientsText: undefined };
  const score = calculateFoodScore(bare);
  assert.equal(dynamicOneLiner(bare, score), null);
});

test("a compound ingredient with nested brackets is named, and its sugar is not missed", () => {
  const pot: Product = {
    ...oats, barcode: "0000000000009", name: "High Protein Vanilla Latte Yogurt",
    ingredientsText: "Strained Yogurt (92%) [Skimmed Milk, Cultures (L. Bulgaricus, S. Thermophilus)], Vanilla Latte (7%) [Water, Coffee Infusion (Water, Coffee), Sugar, Gelling Agent Pectin]",
    nutriments: { energyKcal100g: 69, fat100g: 0, saturatedFat100g: 0, carbohydrates100g: 8, sugars100g: 6.9, protein100g: 8.9, salt100g: 0.08 },
  };
  const line = dynamicOneLiner(pot, calculateFoodScore(pot));
  assert.equal(line, "Strained yogurt and vanilla latte, sweetened with sugar.");
});

test("a plain cultured milk says no sugar is added only when the label lists none", () => {
  const kefir: Product = { ...oats, barcode: "0000000000010", name: "Natural Kefir", ingredientsText: "Organic Skimmed Milk, Cultures",
    nutriments: { energyKcal100g: 40, fat100g: 0.2, saturatedFat100g: 0.1, carbohydrates100g: 4, sugars100g: 3, protein100g: 4.7, salt100g: 0.1 } };
  assert.equal(dynamicOneLiner(kefir, calculateFoodScore(kefir)), "Organic skimmed milk and cultures, with no sugar added on the label.");
});

test("a sausage says how much meat it holds and what fills the rest", () => {
  const sausages: Product = {
    ...oats, name: "Irish Pork Sausages", brand: "Tesco",
    ingredientsText: "Pork (67%), Water, Wheat Flour (Wheat Flour, Calcium Carbonate), Potato Starch, Salt, Stabiliser (Diphosphates), Preservative (Sodium Metabisulphite)",
    nutriments: { energyKcal100g: 265, fat100g: 19, saturatedFat100g: 7, carbohydrates100g: 11, sugars100g: 1, fibre100g: 1, protein100g: 11.4, salt100g: 1.8 },
  };
  assert.equal(
    dynamicOneLiner(sausages, calculateFoodScore(sausages)),
    "67% real pork in this. The rest is filled out with water, wheat flour and potato starch.",
  );
  const unstated = { ...sausages, ingredientsText: "Pork, Water, Wheat Flour, Potato Starch, Salt" };
  assert.doesNotMatch(dynamicOneLiner(unstated, calculateFoodScore(unstated)) ?? "", /%/);
});
