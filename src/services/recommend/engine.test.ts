import { test } from "node:test";
import assert from "node:assert/strict";
import { categorise, comparableShelves, isBakedBeans, minimumSwapGain, passesRules, preferredSwapBarcode, reviewedSwapCautions, sameSwapKind, swapPriority, type SwapCategory, type SwapProfile } from "./engine";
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
const care: SwapCategory[] = [
  ["moisturiser", ["moisturiser", "moisturising cream", "hand cream", "face cream", "day cream", "body lotion"]],
  ["face_moisturiser", []], ["body_lotion", []], ["hand_cream", []],
  ["body_wash", ["shower gel", "body wash"]], ["shampoo", ["shampoo"]], ["hair_body_wash", []],
].map(([slug, keywords]) => ({ id: slug as string, slug: slug as string, name: slug as string, root: "personal_care", purpose: null, keywords: keywords as string[], excludes: [] }));
const cream = (name: string, brand?: string): Product => ({ ...product(name, brand), category: "personal care", ingredientsText: "aqua, glycerin, cetearyl alcohol, phenoxyethanol" });
const shelfOf = (name: string, brand?: string) => categorise(cream(name, brand), care)?.category.slug ?? null;

test("a hand cream, a face cream and a body lotion sit on separate shelves", () => {
  assert.equal(shelfOf("Hand Cream", "Neutrogena"), "hand_cream");
  assert.equal(shelfOf("Concentrated moisturising hand cream Norwegian Formula", "Neutrogena"), "hand_cream");
  assert.equal(shelfOf("ELEMIS Superfood Day Cream, Face Cream Moisturiser 50 ml", "ELEMIS"), "face_moisturiser");
  assert.equal(shelfOf("Neutrogena Hydro Boost Body Lotion Gel", "Neutrogena"), "body_lotion");
  assert.equal(shelfOf("CeraVe Moisturising Cream", "CeraVe"), "moisturiser");
  assert.equal(shelfOf("Hemp Hand Cream", "The Body Shop"), "hand_cream");
  assert.equal(shelfOf("Cracked Heel Foot Moisturiser", "Scholl"), null);
});
test("a hand cream is never compared with a face or body moisturiser", () => {
  for (const slug of ["moisturiser", "face_moisturiser", "body_lotion"]) assert.ok(!comparableShelves(slug).includes("hand_cream"));
  assert.deepEqual(comparableShelves("hand_cream"), ["hand_cream"]);
  assert.ok(!comparableShelves("face_moisturiser").includes("body_lotion"));
});
test("a shampoo and body wash in one is kept off the plain body wash and shampoo shelves", () => {
  assert.equal(shelfOf("Honey and Propolis Shampoo and Shower Gel", "Cosmo Naturel"), "hair_body_wash");
  assert.equal(shelfOf("Shampoo + Body Wash", "Honest"), "hair_body_wash");
  assert.equal(shelfOf("Hair & Body Wash", "Test"), "hair_body_wash");
  assert.equal(shelfOf("Oat Milk Shower Gel", "Monsavon"), "body_wash");
  assert.equal(shelfOf("Anti-Dandruff Shampoo", "Test"), "shampoo");
  assert.deepEqual(comparableShelves("body_wash"), ["body_wash"]);
});

test("baked beans are compared with baked beans, not with tomato sauce or sweets", () => {
  const shelves: SwapCategory[] = [
    { id: "ts", slug: "tomato_sauce", name: "Tomato sauce", root: "sauces", purpose: null, keywords: ["tomato sauce"], excludes: [] },
    { id: "bb", slug: "baked_beans", name: "Baked beans", root: "meals", purpose: null, keywords: [], excludes: [] },
  ];
  for (const name of ["Baked Beans in Tomato Sauce", "Beanz in a rich tomato sauce", "Reduced sugar and salt baked beans"])
    assert.equal(categorise({ ...product(name, "Heinz"), category: "sauces" }, shelves)?.category.slug, "baked_beans", name);
  assert.equal(categorise({ ...product("Tomato Sauce", "Heinz"), category: "sauces" }, shelves)?.category.slug, "tomato_sauce");
  for (const name of ["BEANZ PIZZA", "Cheese Toastie with Heinz Beanz Flavour Potato Crisps", "Jelly Beans"]) assert.equal(isBakedBeans(name), false, name);
});

test("a cheese-flavoured bread or crisp is never put on the cheese shelf", () => {
  const cheese = { id: "c", slug: "cheese", name: "Cheese", root: "dairy", purpose: null, keywords: ["cheese", "cheddar"], excludes: [] };
  const bread = { id: "b", slug: "bread", name: "Bread", root: "bakery", purpose: null, keywords: ["bread", "bloomer"], excludes: [] };
  const crisps = { id: "k", slug: "crisps", name: "Crisps", root: "snacks", purpose: null, keywords: ["crisps"], excludes: [] };
  const shelves = [cheese, bread, crisps];
  const pack = (name: string, brand: string, carbohydrates100g: number) =>
    ({ barcode: "1", name, brand, ingredientsText: "", nutriments: { carbohydrates100g } }) as never;
  assert.equal(categorise(pack("Three cheese bloomer", "Tesco", 41), shelves)?.category.slug, "bread");
  assert.equal(categorise(pack("Oven baked cheese and onion", "Walkers", 70), shelves)?.category.slug, "crisps");
  assert.equal(categorise(pack("Mature cheddar cheese", "Tesco", 0.1), shelves)?.category.slug, "cheese");
});

const kindShelf = (slug: string, keywords: string[]) => ({ slug, name: slug, keywords });
const chocolateShelf = kindShelf("chocolate", ["chocolate", "dark chocolate", "milk chocolate", "buttons", "truffles"]);
const butterShelf = kindShelf("butter", ["butter", "irish butter"]);
const sauceShelf = kindShelf("stir_fry_sauce", ["stir fry sauce", "soy sauce", "teriyaki"]);

test("a pack that only contains or tastes of the shelf word is not swapped on that shelf", async () => {
  const { offShelfKind } = await import("./engine");
  assert.equal(offShelfKind("All butter 6 classic mince pies", butterShelf), true);
  assert.equal(offShelfKind("Butter mintoes", butterShelf), true);
  assert.equal(offShelfKind("Instant Hot Chocolate", chocolateShelf), true);
  assert.equal(offShelfKind("Chocolate & orange mini rolls", chocolateShelf), true);
  assert.equal(offShelfKind("Advent Calendar", chocolateShelf), true);
  assert.equal(offShelfKind("Avena en polvo: chocolate", chocolateShelf), true);
  assert.equal(offShelfKind("Salade de Riz aux Gambas", sauceShelf), true);
});
test("real members of a shelf keep their swaps", async () => {
  const { offShelfKind } = await import("./engine");
  assert.equal(offShelfKind("Dark Chocolate with Whiskey", chocolateShelf), false);
  assert.equal(offShelfKind("Milk Chocolate Buttons", chocolateShelf), false);
  assert.equal(offShelfKind("High Heat Cooking Butter", butterShelf), false);
  assert.equal(offShelfKind("Dark Soy Sauce", sauceShelf), false);
  assert.equal(offShelfKind("Chicken Salad Sandwich", kindShelf("sandwiches", ["sandwich"])), false);
  assert.equal(offShelfKind("Carrot, Parsnip & Beetroot Crisps", kindShelf("crisps", ["crisps", "potato chips"])), false);
});
test("water is not a swap for a soft drink, and American packs are told apart from Irish, British and shop codes", async () => {
  const { offShelfKind, northAmericanBarcode } = await import("./engine");
  assert.equal(offShelfKind("Dasani purified water", kindShelf("soft_drinks", ["soft drink", "cola", "lemonade"])), true);
  assert.equal(offShelfKind("Retro Cola", kindShelf("soft_drinks", ["soft drink", "cola", "lemonade"])), false);
  assert.equal(northAmericanBarcode("0819898011308"), true);
  assert.equal(northAmericanBarcode("5391528040292"), false);
  assert.equal(northAmericanBarcode("00455916"), false);
});
test("a candidate sharing the original's own words is the closer swap", async () => {
  const { sharedNameWords } = await import("./engine");
  assert.equal(sharedNameWords("Dark Soy Sauce", "Soy Sauce"), 2);
  assert.equal(sharedNameWords("Dark Soy Sauce", "Chow Mein Stir Fry Sauce"), 1);
  assert.equal(sharedNameWords("Tuc crackers original", "The Original Cracker"), 1);
});
