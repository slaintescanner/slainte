import { test } from "node:test";
import assert from "node:assert/strict";
import type { Product } from "@/services/products/types";
import { calculateFoodScore } from "./foodScore";
import { summaryFor } from "./productSummary";
import { summaryKey, tidySummary } from "./summaryFacts";

const base = {
  id: "t",
  additives: [],
  organic: false,
  source: "test" as const,
};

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

test("a product with no curated or saved line shows nothing, never a template", () => {
  assert.equal(summaryFor(bark, calculateFoodScore(bark)), null);
});

test("the saved line shows only while it matches the label it was written from", () => {
  const score = calculateFoodScore(bark);
  const line = "Peppermint chocolate bark made mostly of sugar and cocoa, high in saturated fat.";
  const saved = { ...bark, savedSummary: line, savedSummaryKey: summaryKey(bark, score) };
  assert.equal(summaryFor(saved, score), line);
  const relabelled = { ...saved, ingredientsText: "Sugar, palm oil, cocoa mass, peppermint oil" };
  assert.equal(summaryFor(relabelled, calculateFoodScore(relabelled)), null);
});

test("the owner's Bisto line is used as written", () => {
  const bisto = { ...bark, barcode: "5000354919527" };
  assert.equal(
    summaryFor(bisto, calculateFoodScore(bisto)),
    "Instant gravy granules you mix with boiling water, made mostly of thickeners, uses palm fat, and has 4 additives.",
  );
});

test("a written line is cleaned of dashes and quotes, and an unusable one is refused", () => {
  assert.equal(tidySummary('"Oat biscuits \u2014 mostly flour and sugar, with palm fat"'), "Oat biscuits, mostly flour and sugar, with palm fat.");
  assert.equal(tidySummary("Orange juice from concentrate with 10.5g of sugar per 100ml"), "Orange juice from concentrate with 10.5 g of sugar per 100 ml.");
  assert.equal(tidySummary("Grand."), null);
  assert.equal(tidySummary("x".repeat(300)), null);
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
