import { describe, it } from "node:test";
import { strict as assert } from "node:assert";
import type { Product } from "@/services/products/types";
import { calculateFoodScore } from "./foodScore";

const drink = (name: string, sugars: number, ingredientsText: string, category = "Soft drinks"): Product =>
  ({
    id: name, barcode: "", name, brand: "Test", category, organic: false, additives: [], source: "test",
    ingredientsText,
    nutriments: { energyKcal100g: sugars * 4, fat100g: 0, saturatedFat100g: 0, sugars100g: sugars, protein100g: 0, salt100g: 0 },
  }) as Product;

describe("soft drinks with added sugar", () => {
  it("are Bad at 8 g or more per 100 ml (higher sugar-tax band)", () => {
    const coke = drink("Cola", 10.6, "Carbonated water, sugar, colour (caramel E150d), phosphoric acid, natural flavourings including caffeine");
    assert.ok(calculateFoodScore(coke).score <= 24);
  });

  it("are never Good between 5 and 8 g per 100 ml (lower sugar-tax band)", () => {
    const lemonade = drink("Lemonade", 6, "Carbonated water, sugar, citric acid, lemon flavouring");
    assert.ok(calculateFoodScore(lemonade).score <= 49);
  });

  it("leave pure juice with no added sugar to its own panel", () => {
    const juice = drink("Orange juice", 9, "Orange juice", "Fruit juices");
    assert.ok(calculateFoodScore(juice).score > 24);
  });

  it("leave milk drinks to their own panel", () => {
    const kefir = drink("Kefir strawberry drink", 9, "Milk, sugar, strawberry, kefir cultures", "Dairy drinks");
    assert.ok(calculateFoodScore(kefir).score > 24);
  });
});

describe("live fermented drinks", () => {
  const kombucha = (sugars: number) =>
    drink(
      "Organic Blueberry + Mint Kombucha",
      sugars,
      "Water (filtered), Green Tea, Black Tea, Cane Sugar, Blueberry Concentrate, Kombucha Culture",
      "Beverages",
    );

  it("are judged on their panel like kefir under 8 g per 100 ml", () => {
    const result = calculateFoodScore(kombucha(2.9));
    assert.ok(result.score > 49);
    assert.ok(result.reasons.some((r) => r.startsWith("Live fermented drink")));
  });

  it("stay Bad at 8 g or more per 100 ml", () => {
    assert.ok(calculateFoodScore(kombucha(9)).score <= 24);
  });

  it("do not exempt an ordinary sweetened soft drink", () => {
    const lemonade = drink("Lemonade", 2.9, "Carbonated water, sugar, citric acid, lemon flavouring");
    assert.ok(calculateFoodScore(lemonade).score <= 49);
  });

  it("do not exempt a sweetened soda just because the brand is called Kombucha", () => {
    const soda = {
      ...drink("Lemon Soda", 3.94, "Water, Organic Lemon juice, Organic Cane Sugar, Citric acid, Natural flavouring"),
      brand: "All About Kombucha",
    };
    assert.ok(calculateFoodScore(soda).score <= 49);
  });

  it("let a clean live soda under 5 g sugar escape the soda cap", () => {
    const soda = drink("Lemon Live Soda", 3.94, "Water, Organic Lemon juice, Organic Cane Sugar, Chicory Root Fibre, Citric acid, Stevia extract, Live cultures (lactobacillus rhamnosus)");
    assert.ok(calculateFoodScore(soda).score > 49);
  });

  it("keep a live soda capped when it has an artificial sweetener", () => {
    const soda = drink("Live Soda", 3.94, "Water, Cane Sugar, Sucralose, Live cultures (lactobacillus rhamnosus)");
    assert.ok(calculateFoodScore(soda).score <= 49);
  });

  it("keep a live soda capped at 5 g sugar or more", () => {
    const soda = drink("Live Soda", 6, "Water, Cane Sugar, Lemon juice, Live cultures (lactobacillus rhamnosus)");
    assert.ok(calculateFoodScore(soda).score <= 49);
  });
});
