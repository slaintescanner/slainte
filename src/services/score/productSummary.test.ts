import { test } from "node:test";
import assert from "node:assert/strict";
import type { Product } from "@/services/products/types";
import { calculateFoodScore } from "./foodScore";
import { summaryFor } from "./productSummary";

const base = {
  id: "t",
  additives: [],
  organic: false,
  source: "test" as const,
};

test("an older product with no curated copy still gets a summary", () => {
  const bark: Product = {
    ...base,
    barcode: "4069366123866",
    name: "Peppermint Bark",
    brand: "Moser Roth",
    ingredientsText: "Sugar, cocoa mass, cocoa butter, whole milk powder, peppermint oil",
    nutriments: {
      energyKcal100g: 520,
      fat100g: 34,
      saturatedFat100g: 20.7,
      carbohydrates100g: 57,
      sugars100g: 49.7,
      protein100g: 5.7,
      salt100g: 0.12,
    },
    createdAt: "2026-10-01T09:00:00Z",
  };
  const summary = summaryFor(bark, calculateFoodScore(bark));
  assert.ok(summary);
  assert.match(summary, /Made with sugar, cocoa mass and cocoa butter/);
  assert.match(summary, /49.7 g of sugar and 20.7 g of saturated fat per 100 g/);
});

test("curated barcode copy wins over the label-written summary", () => {
  const oats: Product = {
    ...base,
    barcode: "5099801003018",
    name: "Organic Porridge Oats",
    brand: "Flahavan's",
    ingredientsText: "Organic wholegrain rolled oats",
    nutriments: {
      energyKcal100g: 371,
      fat100g: 5.8,
      saturatedFat100g: 1,
      carbohydrates100g: 64,
      sugars100g: 0.9,
      fibre100g: 8.3,
      protein100g: 11,
      salt100g: 0.01,
    },
    createdAt: "2026-11-01T09:00:00Z",
  };
  assert.equal(
    summaryFor(oats, calculateFoodScore(oats)),
    "One ingredient: organic wholegrain oats. Plenty of fibre and protein, almost no sugar or salt, and zero additives.",
  );
});
