import { test } from "node:test";
import assert from "node:assert/strict";
import type { Product } from "@/services/products/types";
import {
  calculateCosmeticScore,
  FRAGRANCE_ALLERGEN_MAX_DEDUCTION,
  positionWeight,
} from "./cosmeticScore";

const BANOR_INGREDIENTS =
  "Aqua (Water), Helianthus Annuus (Sunflower) Seed Oil, Sheep Milk Powder, Betaine, Glycerin, Simmondsia Chinensis (Jojoba) Seed Oil, Polysorbate 20, Carbomer, Tocopherol (Vitamin E), Lactic Acid, Lavandula Hybrida (Lavender) Grosso Herb Oil, Aminomethyl Propanol, Pelargonium Graveolens (Geranium) Oil, Cananga Odorata (Ylang Ylang) Flower Oil, Tetrasodium Glutamate Diacetate, Dehydroacetic Acid, Geraniol, Benzyl Alcohol, Linalool, Linalyl Acetate, Citronellol, Beta-Caryophyllene, Camphor, Terpineol, Geranyl Acetate, Benzyl Benzoate, Limonene, Benzyl Salicylate, Farnesol, Citral, Pinene, Coumarin, Isoeugenol";

const BANOR_WASH_INGREDIENTS =
  "Aqua (Water), Sodium Lauryl Methyl Isethionate, Cocamidopropyl Betaine, Sodium Cocoyl Isethionate, Sodium Methyl Oleoyl Taurate, Glycol Distearate, Sheep Milk Powder, Tetrasodium Glutamate Diacetate, Steareth-4, Dehydroacetic Acid, Lavandula Hybrida (Lavender) Grosso Herb Oil, Pelargonium Graveolens (Geranium) Oil, Cananga Odorata (Ylang Ylang) Oil/Extract, Benzyl Alcohol, Linalool, Linalyl Acetate, Geraniol, Citronellol, Sodium Benzoate, Beta-Caryophyllene, Camphor";

function cosmeticProduct(ingredientsText: string, overrides: Partial<Product> = {}): Product {
  return {
    id: "0299001000126",
    barcode: "0299001000126",
    name: "Sheep Milk Hand Cream 30ml",
    brand: "Bánór",
    category: "Hand cream",
    ingredientsText,
    additives: [],
    nutriments: {},
    organic: false,
    source: "brand_published",
    ...overrides,
  };
}

test("Bánór scores 79 Excellent with every one of its 33 ingredients rated", () => {
  const result = calculateCosmeticScore(cosmeticProduct(BANOR_INGREDIENTS));
  assert.ok(result);
  assert.equal(result.score, 79);
  assert.equal(result.band, "Excellent");
  assert.equal(result.ingredients.length, 33);
  assert.equal(result.unratedCount, 0);
  assert.deepEqual(result.counts, { high: 0, moderate: 13, low: 7, none: 13 });
  assert.ok(!/capped deduction/.test(result.reasons.join(" ")));
});

test("Bánór hand and body wash scores 72 Good with all 21 ingredients rated", () => {
  const result = calculateCosmeticScore(cosmeticProduct(BANOR_WASH_INGREDIENTS, {
    id: "0299001000133",
    barcode: "0299001000133",
    name: "Hand & Body Milk Wash 250ml",
    category: "hand and body wash",
  }));
  assert.ok(result);
  assert.equal(result.score, 72);
  assert.equal(result.band, "Good");
  assert.equal(result.ingredients.length, 21);
  assert.equal(result.unratedCount, 0);
  assert.deepEqual(result.counts, { high: 0, moderate: 4, low: 9, none: 8 });
  assert.ok(!/capped deduction/.test(result.reasons.join(" ")));
});

test("declared fragrance allergens share one deduction capped at 8 points", () => {
  const allergens = [
    "Geraniol",
    "Linalool",
    "Linalyl Acetate",
    "Citronellol",
    "Terpineol",
    "Benzyl Benzoate",
    "Limonene",
    "Benzyl Salicylate",
    "Farnesol",
    "Citral",
    "Pinene",
    "Coumarin",
    "Isoeugenol",
  ];
  const result = calculateCosmeticScore(cosmeticProduct(["Aqua", ...allergens].join(", ")));
  assert.ok(result);
  assert.equal(FRAGRANCE_ALLERGEN_MAX_DEDUCTION, 8);
  assert.equal(result.counts.moderate, 13);
  assert.equal(result.score, 92);
});

test("declared cotton botanical is rated without treating damaged label text as an ingredient", () => {
  const result = calculateCosmeticScore(cosmeticProduct("Aqua, Glycerin, Gossypium Herbaceum (cotton), Aurate"));
  assert.ok(result);
  const cotton = result.ingredients.find((entry) => entry.name === "Gossypium Herbaceum");
  assert.ok(cotton);
  assert.equal(cotton.known, true);
  assert.equal(cotton.concern, "none");
  assert.equal(result.ingredients.find((entry) => entry.name === "Aurate")?.known, false);
});

test("retailer toothpaste labels rate the phosphoric acid typo and ignore formulation disclaimers", () => {
  const result = calculateCosmeticScore(cosmeticProduct(
    "Aqua, Glycerin, Prosphoric Acid, As we are always looking to improve our products, our formulations change from time to time, so please always check the product packaging before use",
  ));
  assert.ok(result);
  assert.equal(result.unratedCount, 0);
  assert.equal(result.ingredients.find((entry) => entry.name === "Prosphoric Acid")?.concern, "none");
  assert.equal(result.ingredients.some((entry) => /formulations|packaging|improve our products/i.test(entry.name)), false);
});

test("retailer spacing damage is rated only through exact known-ingredient aliases", () => {
  const result = calculateCosmeticScore(cosmeticProduct(
    "Aqua, Cucumis Sat I Vus Fru It Ex Tract / Cucumber Fruit Ex Tract, Hydrox Yace Tophenone, Please See Back Of Pack For The Latest Ingredients List Country Country of Origin China",
  ));
  assert.ok(result);
  assert.equal(result.unratedCount, 0);
  assert.equal(result.ingredients.find((entry) => entry.name === "Cucumis Sat I Vus Fru It Ex Tract")?.concern, "none");
  assert.equal(result.ingredients.find((entry) => entry.name === "Hydrox Yace Tophenone")?.concern, "none");
  assert.equal(result.ingredients.some((entry) => /latest ingredients|country of origin/i.test(entry.name)), false);
});

test("C13-14 Isoalkane is rated as a low-concern mineral oil", () => {
  const result = calculateCosmeticScore(cosmeticProduct("Aqua, C13-14 Isoalkane"));
  assert.ok(result);
  assert.equal(result.unratedCount, 0);
  assert.equal(result.ingredients.find((entry) => entry.name === "C13-14 Isoalkane")?.concern, "low");
});

test("the bottom third of an INCI list carries a 0.3 position weight", () => {
  assert.equal(positionWeight(0, 33), 1);
  assert.equal(positionWeight(5, 33), 0.85);
  assert.equal(positionWeight(10, 18), 0.7);
  assert.equal(positionWeight(12, 18), 0.3);
  assert.equal(positionWeight(22, 33), 0.3);
});
