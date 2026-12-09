import { test } from "node:test";
import assert from "node:assert/strict";
import { productAnswerMarkdown } from "./answer";

const base = {
  barcode: "5391526416129", name: "Sourdough", brand: "Gallaghers", additives: [],
  ingredientsText: "Wheat flour, water, salt",
  nutriments: { protein100g: 10.7, carbohydrates100g: 34, fat100g: 7.9, servingSize: "2 slices (67 g)" },
} as never;

test("per serving macros in Protein, Carbs, Fat order with link", () => {
  const md = productAnswerMarkdown(base, { score: 91, band: "Excellent", summary: "Two slices give 6.8 g of fibre." }, { productUrl: true });
  assert.match(md, /\| Protein \| 7\.2 g \|\n\| Carbs \| 23 g \|\n\| Fat \| 5\.3 g \|/);
  assert.match(md, /\*\[Full breakdown on Sláinte →\]\(https:\/\/tryslainte\.com\/product\/5391526416129\)\*/);
  assert.match(md, /\*\*Additives\*\* · No additives listed\./);
});

test("no product page means no breakdown line; no serving means per 100 g", () => {
  const p = { ...(base as object), nutriments: { protein100g: 10 } } as never;
  const md = productAnswerMarkdown(p, { score: 50, band: "Poor", summary: null });
  assert.doesNotMatch(md, /Full breakdown/);
  assert.match(md, /\*\*Macros per 100 g\*\*/);
});

test("garbled ingredients are flagged", () => {
  const p = { ...(base as object), ingredientsText: "(67g)\n758 kJ\n181 kcal" } as never;
  const md = productAnswerMarkdown(p, { score: 91, band: "Excellent", summary: null });
  assert.match(md, /Ingredients unavailable to verify/);
  assert.doesNotMatch(md, /⚠️/);
});

test("score line has nothing after it; additives one per line; palm named", () => {
  const p = { ...(base as object), ingredientsText: "Sugar, glucose syrup, palm fat, emulsifiers (E471), raising agents (E500)",
    nutriments: { sugars100g: 55, saturatedFat100g: 14, protein100g: 5 } } as never;
  const md = productAnswerMarkdown(p, { score: 24, band: "Bad", summary: null }, { productUrl: true });
  assert.match(md, /\*\*Sláinte Score · 24\/100 \(Bad\)\*\*  \n/);
  assert.match(md, /\*\*Additives\*\*\n- .*E471.*\n- .*E500/);
  assert.match(md, /Bottom line\*\* · .*palm fat/);
});
