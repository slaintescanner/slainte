import { test } from "node:test";
import assert from "node:assert/strict";
import type { Product } from "@/services/products/types";
import { energyHookFacts } from "./energyHook";
import { makerProfile } from "@/services/products/makerProfiles";

const sibly: Product = {
  id: "test", barcode: "0781005099649", name: "The Sibly Energy Balls", brand: "The Sibly",
  ingredientsText: "Peanut Butter (47%) (Roasted Peanuts, Sugar, Peanut Oil, Salt), Honey, 74% Dark Chocolate (Sugar, Cocoa Mass, Cocoa Butter, Soya, Vanilla Extract), Oats",
  nutriments: {}, additives: [], organic: false, source: "test",
};

test("maker recognition is exact and shares Sibly identity across packs", () => {
  assert.equal(makerProfile("The Sibly")?.id, "sibly");
  assert.equal(makerProfile("The Sibly Co")?.id, "sibly");
  assert.equal(makerProfile("The Sibly Food Co.")?.id, "sibly");
  assert.equal(makerProfile("The Sibly Other Company"), undefined);
});

test("recipe facts use leading label ingredients, not nested sugar or invented dates", () => {
  assert.deepEqual(energyHookFacts(sibly)?.ingredients, ["peanut butter", "honey", "dark chocolate"]);
});

test("missing or unfamiliar labels do not invent a recipe", () => {
  assert.deepEqual(energyHookFacts({ ...sibly, ingredientsText: "" })?.ingredients, []);
  assert.deepEqual(energyHookFacts({ ...sibly, ingredientsText: "Unknown blend, Honey, Oats" })?.ingredients, []);
});

test("recipe hook eligibility excludes ordinary foods", () => {
  assert.equal(energyHookFacts({ ...sibly, name: "Peanut Butter" }), null);
});