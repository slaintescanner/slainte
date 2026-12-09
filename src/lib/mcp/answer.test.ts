import { test } from "node:test";
import assert from "node:assert/strict";
import { bottomLine, productAnswerMarkdown } from "./answer";
import { productScore, toProductJson } from "./product";
import { calculateFoodScore } from "@/services/score/foodScore";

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


test("Celebrations bottom line explains sugar and saturated fat with serving figures and palm", () => {
  const p = { ...(base as object), ingredientsText: "Sugar, glucose syrup, cocoa butter, milk fat, palm fat",
    nutriments: { sugars100g: 55, saturatedFat100g: 14, servingSize: "27.3 g" } } as never;
  assert.equal(bottomLine(p), "Each 27.3 g serving has 15 g of sugar and 3.8 g of saturated fat, with palm fat among the ingredients; frequent sugary snacks increase tooth-decay risk, and too much saturated fat can raise LDL cholesterol.");
});

test("unknown serving uses declared per 100 g and never assumes palm", () => {
  const p = { ...(base as object), nutriments: { saturatedFat100g: 8 } } as never;
  assert.equal(bottomLine(p), "Per 100 g has 8 g of saturated fat; too much saturated fat can raise LDL cholesterol.");
  assert.doesNotMatch(bottomLine(p), /palm|spike|no protein/);
});

test("high salt explains blood pressure rather than just score impact", () => {
  const p = { ...(base as object), nutriments: { salt100g: 2, servingSize: "50 g" } } as never;
  assert.equal(bottomLine(p), "Each 50 g serving has 1 g of salt; too much salt can raise blood pressure.");
});

test("missing ingredients never earns a reassuring verdict", () => {
  const p = { ...(base as object), ingredientsText: "", nutriments: { protein100g: 25 } } as never;
  assert.match(bottomLine(p), /ingredients are unavailable to verify/);
});


test("structured assistant answers share the bottom line without changing the score", () => {
  const p = { ...(base as object), barcode: "5000159570701", name: "Celebrations", brand: "Mars",
    category: "confectionery", ingredientsText: "Sugar, glucose syrup, cocoa butter, milk fat, palm fat",
    nutriments: { energyKcal100g: 490, fat100g: 24, saturatedFat100g: 14, carbohydrates100g: 62,
      sugars100g: 55, protein100g: 5.5, salt100g: 0.4, servingSize: "27.3 g" } } as never;
  const result = productScore(p);
  assert.ok(result);
  assert.equal(result.score, calculateFoodScore(p).score);
  assert.equal(result.summary, bottomLine(p));
  assert.equal(toProductJson(p).summary, bottomLine(p));
});

test("estimated meals are labelled as estimates on the score line", () => {
  const md = productAnswerMarkdown(
    { barcode: "0000000000000", name: "Chicken & Rice", brand: "Meals", nutriments: {}, ingredientsText: "chicken, rice" } as never,
    { score: 72, band: "Good", summary: null },
    { estimated: true },
  );
  assert.match(md, /Sláinte Score · Estimated ~72\/100 \(Good\)/);
  assert.match(md, /back label needed/);
});
