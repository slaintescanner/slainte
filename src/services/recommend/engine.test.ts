import { test } from "node:test";
import assert from "node:assert/strict";
import { categorise, minimumSwapGain, passesRules, preferredSwapBarcode, reviewedSwapCautions, sameSwapKind, swapPriority, type SwapCategory, type SwapProfile } from "./engine";
import { classifyCategory } from "@/services/products/categories";
import { crispShelf } from "@/services/products/crispCategory";
import type { Product } from "@/services/products/types";

const categories: SwapCategory[] = [
  { id: "ham", slug: "ham", name: "Ham", root: "meat", purpose: null, keywords: ["ham", "sliced ham"], excludes: [] },
  { id: "chicken", slug: "chicken", name: "Chicken", root: "meat", purpose: null, keywords: ["roast chicken"], excludes: [] },
  { id: "crisps", slug: "crisps", name: "Crisps", root: "snacks", purpose: null, keywords: ["crisps"], excludes: ["ham", "chicken", "beef", "pork", "protein"] },
  { id: "tortilla", slug: "tortilla_chips", name: "Tortilla chips", root: "snacks", purpose: null, keywords: ["tortilla chips"], excludes: [] },
];
const product = (name: string, brand?: string): Product => ({ id: "test", barcode: "0000000000000", name, brand, category: "deli meats", nutriments: {}, additives: [], organic: false, source: "community" });
const profile: SwapProfile = { score: 53, band: "Good", protein: 6.1, sugar: 5.2, fibre: 5.2, saturatedFat: 2.6, salt: 1.4, calories: 515, ingredientCount: 14, additiveCount: 1, sweetenerCount: 0, nonFood: false, baseCategory: "deli meats" };

test("O'Donnells ham flavour stays on the crisp shelf even without crisps in its title", () => {
  const p = product("Christmas Spiced Ham", "O' Donnells");
  assert.equal(categorise(p, categories)?.category.slug, "crisps");
  assert.equal(classifyCategory({ productName: p.name, brand: p.brand, categoryTags: ["deli meats"], hasNutrition: true }).category, "crisps");
});
test("ham-flavoured tortilla trees are snacks, not sliced ham", () => {
  const p = product("PERFECT CHRISTMAS GLAZED HAM FLAVOUR TORTILLA TREE", "Also");
  assert.equal(categorise(p, categories)?.category.slug, "tortilla_chips");
  assert.equal(classifyCategory({ productName: p.name, hasNutrition: true }).category, "crisps");
});
test("chicken-flavoured crisps stay on the snack shelf", () => {
  assert.equal(categorise(product("Roast Chicken Flavour Potato Crisps", "Golden Wonder"), categories)?.category.slug, "crisps");
});
test("real sliced ham remains deli meat", () => {
  assert.equal(categorise(product("Sliced Ham", "Denny"), categories)?.category.slug, "ham");
  assert.equal(classifyCategory({ productName: "Sliced Ham", hasNutrition: true }).category, "deli_meats");
});
test("wraps, frozen chips, pure cheese crisps and protein snacks are not ordinary crisp swaps", () => {
  for (const name of ["Ham Tortilla Wrap", "Frozen Oven Chips", "Cheddar Cheese Crisps", "Protein Crisps", "Fish and Chips"]) assert.equal(crispShelf({ name }), null);
});
test("Joe's Irish brand is promoted even with a non-539 barcode", () => {
  const joe = { barcode: "0299001000027", brand: "Joe's Farm Crisps", slainte_score: 60 };
  const imported = { barcode: "5390000000000", brand: "Imported brand", slainte_score: 64 };
  assert.equal(swapPriority(joe), 90);
  assert.equal(swapPriority(imported), 64);
  assert.ok(swapPriority(joe) > swapPriority(imported));
  assert.equal(joe.slainte_score, 60);
});
test("an Irish flavour without a verified Irish brand receives no origin boost", () => {
  assert.equal(swapPriority({ barcode: "5390000000001", brand: "Irish Style Imports", slainte_score: 64 }), 64);
});
test("reviewed Joe's pairing admits its seven point gain without lowering ordinary strict requirements", () => {
  assert.equal(preferredSwapBarcode("5011096012995"), "0299001000027");
  assert.equal(minimumSwapGain("5011096012995", "0299001000027"), 1);
  assert.equal(minimumSwapGain("5011096012995", "4061463701510"), 8);
  assert.ok(60 - 53 >= minimumSwapGain("5011096012995", "0299001000027"));
  assert.ok(53 - 53 < minimumSwapGain("5011096012995", "0299001000027"));
});
test("Joe's is the reviewed alternative across O'Donnells brand spellings", () => {
  for (const brand of ["O'Donnells", "O’Donnells", "O' Donnells", "O Donnell", "O'DONNELLS"]) {
    assert.equal(preferredSwapBarcode("5011096005898", brand), "0299001000027");
    assert.equal(minimumSwapGain("5011096012193", "0299001000027", true, brand), 1);
    assert.equal(minimumSwapGain("5011096012193", "4061463701510", true, brand), 8);
  }
  assert.equal(preferredSwapBarcode("5098732001490", "McDonnells"), null);
  assert.equal(preferredSwapBarcode("4061463701510", "Also"), null);
});
test("Ballymaloe is the reviewed first alternative for Hellmann's Real Mayonnaise", () => {
  assert.equal(preferredSwapBarcode("8722700479475", "Hellmann's"), "5099229003317");
  assert.equal(preferredSwapBarcode("8722700479475", "Another brand"), "5099229003317");
  assert.equal(preferredSwapBarcode("5099229003317", "Ballymaloe"), null);
});

test("the reviewed mayonnaise swap discloses its saturated-fat increase", () => {
  const hellmanns = { ...profile, score: 38, saturatedFat: 6.2, baseCategory: "groceries" };
  const ballymaloe = { ...profile, score: 46, saturatedFat: 9.3, baseCategory: "sauces" };
  assert.equal(reviewedSwapCautions("8722700479475", "5099229003317", hellmanns, ballymaloe).length, 1);
  assert.deepEqual(reviewedSwapCautions("5011096012995", "0299001000027", hellmanns, ballymaloe), []);
});

test("root veg crisps share the snack comparison, but other categories stay like for like", () => {
  const joe = { ...profile, score: 60, salt: 0.7, saturatedFat: 3.84, baseCategory: "vegetable crisps" };
  assert.equal(sameSwapKind(profile, joe, true), true);
  assert.equal(sameSwapKind(profile, joe, false), false);
  assert.equal(sameSwapKind(profile, { ...joe, nonFood: true }, true), false);
  assert.equal(passesRules(profile, joe, [{ metric: "salt", operator: ">", threshold: 1.5 }, { metric: "saturated_fat", operator: ">", threshold: 5 }], null), true);
  assert.equal(passesRules(profile, { ...joe, salt: 2 }, [{ metric: "salt", operator: ">", threshold: 1.5 }], null), false);
});