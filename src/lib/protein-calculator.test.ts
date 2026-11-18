import { describe, it } from "node:test";
import { strict as assert } from "node:assert";
import { calculateProtein, dayProtein, parseWeight, PROTEIN_DAY, rangeRows } from "./protein-calculator";

describe("protein calculator", () => {
  it("72 kg building muscle over 4 meals gives 115 to 144 g, about 130 g, about 32 g a meal", () => {
    assert.deepEqual(calculateProtein(72, "muscle", 4), { minimum: 115, maximum: 144, target: 130, perMeal: 32, meals: 4 });
  });

  it("general health uses 0.83 to 1.2 g/kg (70 kg gives 58 to 84 g)", () => {
    const r = calculateProtein(70, "general");
    assert.equal(r.minimum, 58);
    assert.equal(r.maximum, 84);
  });

  it("stay active uses 1.2 to 1.6 g/kg (80 kg gives 96 to 128 g)", () => {
    const r = calculateProtein(80, "active");
    assert.equal(r.minimum, 96);
    assert.equal(r.maximum, 128);
  });

  it("lose fat, keep muscle uses 1.6 to 2.2 g/kg (80 kg gives 128 to 176 g)", () => {
    const r = calculateProtein(80, "fatLoss");
    assert.equal(r.minimum, 128);
    assert.equal(r.maximum, 176);
  });

  it("meals per day changes only the per-meal amount", () => {
    const three = calculateProtein(72, "muscle", 3);
    const five = calculateProtein(72, "muscle", 5);
    assert.equal(three.target, five.target);
    assert.equal(three.perMeal, 43);
    assert.equal(five.perMeal, 26);
  });

  it("pounds convert with 2.20462 lb per kg", () => {
    const check = parseWeight("158.7", "lb");
    assert.ok(check.ok);
    if (check.ok) assert.equal(calculateProtein(check.kg, "muscle").minimum, 115);
  });

  it("rejects zero, negatives, words and out-of-range adult weights", () => {
    assert.equal(parseWeight("0", "kg").ok, false);
    assert.equal(parseWeight("-70", "kg").ok, false);
    assert.equal(parseWeight("seventy", "kg").ok, false);
    assert.equal(parseWeight("20", "kg").ok, false);
    assert.equal(parseWeight("300", "kg").ok, false);
    assert.equal(parseWeight("72,5", "kg").ok, true);
  });

  it("muscle table matches the guide: 60 kg 96 to 120 g up to 100 kg 160 to 200 g", () => {
    assert.deepEqual(
      rangeRows("muscle", [60, 70, 80, 90, 100]).map((r) => [r.minimum, r.maximum]),
      [[96, 120], [112, 140], [128, 160], [144, 180], [160, 200]],
    );
  });

  it("the example day adds up to about 120 g from its label figures", () => {
    assert.equal(Math.round(dayProtein(PROTEIN_DAY)), 120);
  });
});
