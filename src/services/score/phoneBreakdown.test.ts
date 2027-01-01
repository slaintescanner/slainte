import { describe, it } from "node:test";
import { strict as assert } from "node:assert";
import { calculateFoodScore } from "./foodScore";
import { foodBreakdown, foodWhy } from "./phoneBreakdown";
import type { Product } from "@/services/products/types";

const make = (name: string, category: string, ingredientsText: string, nutriments: Record<string, unknown>) =>
  ({ id: name, barcode: "0000000000000", name, brand: "Test", category, ingredientsText, additives: [], organic: false, source: "test", nutriments }) as unknown as Product;

const can = make("Lemonade", "soft drinks", "Carbonated Water, Lemon Juice, Sugar, Citric Acid.", {
  energyKcal100g: 31, fat100g: 0, saturatedFat100g: 0, carbohydrates100g: 7.7, sugars100g: 7.7, protein100g: 0, salt100g: 0.1, servingSize: "330 ml",
});
const oats = make("Porridge Oats", "cereals", "Wholegrain oats.", {
  energyKcal100g: 370, fat100g: 8, saturatedFat100g: 1.5, carbohydrates100g: 60, sugars100g: 1, fibre100g: 9, protein100g: 11, salt100g: 0.01,
});

describe("the phone's what's inside", () => {
  it("shows a drink as the whole can in ml, with no switch", () => {
    const b = foodBreakdown(can, calculateFoodScore(can));
    assert.equal(b.views.length, 1);
    assert.equal(b.views[0]!.label, "Per 330 ml");
    assert.equal(b.opens, b.views[0]!.key);
    // 7.7 g per 100 ml is 25 g in the can.
    assert.equal(b.views[0]!.macros.find((m) => m.key === "carbs")!.value, "25 g");
    for (const r of [...b.views[0]!.good, ...b.views[0]!.watch]) assert.doesNotMatch(r.daily ?? "", /100 g/);
  });
  it("opens a food with no pack serving per 100 g only", () => {
    const b = foodBreakdown(oats, calculateFoodScore(oats));
    assert.deepEqual(b.views.map((v) => v.label), ["Per 100 g"]);
    assert.equal(b.opens, "per100");
    assert.equal(b.views[0]!.macros.find((m) => m.key === "protein")!.value, "11 g");
  });
  it("offers per serving when the pack states one, and keeps additives out of the two lists", () => {
    const served = { ...oats, nutriments: { ...oats.nutriments, servingSize: "40 g" } } as Product;
    const b = foodBreakdown(served, calculateFoodScore(served));
    assert.deepEqual(b.views.map((v) => v.label), ["Per 100 g", "Per serving"]);
    assert.equal(b.views[1]!.note, "One serving: 40 g");
    assert.equal(b.views[1]!.macros.find((m) => m.key === "protein")!.value, "4.4 g");
    for (const v of b.views) assert.equal([...v.good, ...v.watch].some((r) => r.key === "additives"), false);
    assert.equal(b.additives?.key, "additives");
  });
  it("titles the reasons with the product's own band", () => {
    const score = calculateFoodScore(can);
    const why = foodWhy(can, score);
    assert.ok(why && why.reasons.length > 0 && why.reasons.length <= 4);
    assert.equal(why.title, `Why this score is ${score.band.toLowerCase()}`);
  });
});

describe("calories serving note", () => {
  it("never doubles the brackets when the pack serving already has them", async () => {
    const { perServingNote } = await import("./nutrientPanel");
    assert.equal(perServingNote("1 serving (50 ml)"), "kcal per serving (50 ml)");
    assert.equal(perServingNote("2 biscuits (25 g)"), "kcal per serving: 2 biscuits (25 g)");
    assert.equal(perServingNote("30 g"), "kcal per serving (30 g)");
  });
  it("explains every additive on the label, most attention first, and none when there are none", () => {
    const cured = { ...oats, name: "Cooked Ham", category: "cooked meats", ingredientsText: "Pork, salt, antioxidant (E300), preservative (E250)." , additives: ["en:e300", "en:e250"] } as Product;
    const b = foodBreakdown(cured, calculateFoodScore(cured));
    assert.equal(b.additiveList.length, Number(b.additives!.value));
    assert.deepEqual(b.additiveList.map((a) => a.name.split(" ")[0]), ["E250", "E300"]);
    for (const a of b.additiveList) {
      assert.ok(a.explanation.length > 20);
      assert.ok(a.level.length > 0);
    }
    assert.deepEqual(foodBreakdown(oats, calculateFoodScore(oats)).additiveList, []);
  });
});
