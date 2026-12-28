import { isPlainWater, plainWaterReasons } from "./plainWater";
import type { Product } from "@/services/products/types";
import type { SláinteScoreResult } from "./types";
import { summaryKey } from "./summaryFacts";
import type { CosmeticScoreResult } from "./cosmeticScore";
import { plainCosmeticSummary } from "./cosmeticPlainSummary";

/**
 * Short curated summaries shown under the score, keyed by barcode. Each one is
 * written from that product's verified label only. Display only: the score is
 * never changed by anything here. Products without curated copy get one line
 * written from their own label and saved on the product.
 */
const PRODUCT_SUMMARIES: Record<string, string> = {
  // Bisto gravy granules, the owner's own wording and the voice the writer follows.
  "5000354919527":
    "Instant gravy granules you mix with boiling water, made mostly of thickeners, uses palm fat, and has 4 additives.",
  "8722700479475":
    "Made with 78% rapeseed oil, eggs and vinegar, with two additives and very little sugar; at 79 g of fat, 6.2 g of saturated fat and 1.2 g of salt per 100 g, a dollop on the sandwich goes a long way.",
  // Glenisk range, written from the Tesco pack labels.
  "5099749001817":
    "One ingredient: goats milk. Per 100 ml it has 3.5 g of protein, 3.8 g of fat and 4.9 g of the milk's own sugar, with nothing added.",
  "5099649004505":
    "Whole milk, skimmed milk and cream, set with live cultures and seasoned with salt. Per 100 g it has 12.6 g of protein, 7 g of fat and 2 g of sugar, with no thickeners or additives. Contains milk.",
  "label-glenisk-high-protein-vanilla-latte-220g":
    "92% strained yogurt made from skimmed milk, with a 7% vanilla latte layer of coffee, sugar, caramel syrup and added caffeine, set with pectin. Per 100 g it has 8.9 g of protein, 6.9 g of sugar and no fat. Contains milk.",
  "label-glenisk-organic-creme-fraiche-225g":
    "Just organic whole milk, organic cream and two live cultures, with no thickeners. It is cream, so there is 22 g of fat and 13 g of saturated fat per 100 g, and a spoonful in a sauce goes a long way. Contains milk.",
  "label-glenisk-organic-peach-kefir-400g":
    "Organic skimmed milk and live cultures with 8% organic peach, cane sugar, maize starch and a natural flavouring. Per 100 g it has 4.7 g of protein, 9.7 g of sugar and almost no fat. Contains milk.",
  // Glenisk High Protein Strawberry 215 g, label from glenisk.com.
  "5099649004468":
    "91% strained yogurt made from skimmed milk, with an 8% strawberry layer thickened with pectin and guar gum. Per 100 g it has 9.4 g of protein, 6.6 g of sugar and no fat. Contains milk.",
  "5391530050890":
    "Made in Navan, Co. Meath. A blend of whey concentrate and isolate with sunflower and soya lecithin. The maker declares 26 g of protein per 30 g scoop, with no added sugar, 0.5 g saturated fat and 0.3 g salt per 100 g. Contains milk and soya.",
  // Emerald Irish Ice Cream. Sugars and saturates estimated from declared carbs and fat except Vanilla Bean.
  "0299001000065":
    "Whole milk and cream make up over two thirds of the tub, with egg yolk and real vanilla beans. No palm or vegetable fat, just sugar and a stabiliser, so it is an honest treat.",
  "0299001000072":
    "The same cream-led vanilla base with sea salt added. The salt is still low for a dessert, and the fat is all dairy.",
  "0299001000089":
    "Real milk, cream and salted butter with toffee sauce and burnt sugar. More sugar than the vanilla and one flavouring, but no vegetable fats.",
  "0299001000096":
    "Milk and cream with honey sauce and honeycomb pieces. The honeycomb pushes sugar to around 32 g per 100 g, the highest in the range.",
  "0299001000102":
    "A cream base with caramel sauce, cocoa and chocolate. The chocolate brings soya lecithin, so it misses the fresh dairy fat credit the plainer flavours get.",
  "0299001000119":
    "Cream leads the list, with a salted caramel sauce worked through. Plenty of sugar and a little flavouring, but the fat is all dairy.",
  // Melody's Date Me Energy Bar, owner-supplied nutrition table.
  "0299001000041":
    "Made in Mayo with oats, peanuts, dates and honey. A 50 g bar has 212 kcal, 5 g of sugar and 12.65 g of protein, and the maker's own estimate puts fibre at about 3.5 g. Coconut oil and chocolate keep the saturated fat high.",
  // Guinness Draught 440 ml can.
  "5000213027738":
    "A traditional recipe made with just water, barley, hops and yeast, with low sugar and zero artificial additives. It is capped at 20 Bad solely because alcohol carries a hard health ceiling.",
  // Supernature Peanut Butter Cups.
  "5391534340027":
    "Calorie-dense chocolate, but made with only four real kitchen ingredients and zero palm oil or emulsifiers.",
  // Joe's Farm root vegetable crisps.
  "0299001000027":
    "Fried and salted root veg with genuine farm provenance, free of flavour enhancers and artificial additives.",
  // Mella's butter fudge.
  "0299001000010":
    "A sugar-heavy treat made with real Irish butter and no palm oil. It does carry one additive, propylene glycol, so keep it for the odd occasion.",
  // Nibbed Hot Cacao Starter Kit.
  "5391552510082":
    "Just ground organic cacao beans, with almost no sugar and plenty of fibre and protein. The natural cocoa butter makes it rich in fat and calories, which keeps it at Good.",
  // Glenisk Kefir Natural Yogurt 1 kg.
  "0299001000058":
    "Skimmed milk fermented with 17 live cultures, and nothing added. Light at 40 kcal per 100 g with almost 5 g of protein and only the milk's own sugar.",
  // Flahavan's Organic Porridge Oats.
  "5099801003018":
    "One ingredient: organic wholegrain oats. Plenty of fibre and protein, almost no sugar or salt, and zero additives.",
  // O'Donnells Salt & Vinegar Crisps 44 g (owner-requested closing line).
  "5011096005898":
    "3 ingredients led by potatoes and vegetable oil, including 1 additive. Good for a bag of crisps, but that 2.2 g of salt still bites.",
  // OAC Snacks, Cork. Internal codes until real pack barcodes are scanned.
  "2000000000015":
    "Peanut and almond butter lead, with real pecans and a little maple. Over 10 g of fibre per 100 g and no additives, though honey and maple keep the sugar up.",
  "2000000000022":
    "Cashew butter, oats and dried cranberries with whey protein. 20 g of protein per 100 g and nothing artificial, but the fruit and honey push sugar past 23 g.",
  "2000000000039":
    "Peanut butter, oats and whey with real cocoa, cocoa nibs and date-sweetened chocolate chips. No additives, though honey and dates bring sugar to about 24 g per 100 g.",
  "2000000000046":
    "Peanuts make up 39% of the ball, with oats, honey and whey protein. 24 g of protein and almost 8 g of fibre per 100 g, and no additives.",
  "2000000000053":
    "Peanut butter, oats, whey and 7% collagen give it 26.6 g of protein per 100 g. Low in salt and additive free, with honey and dark chocolate behind the 18 g of sugar.",
  "2000000000060":
    "Proper organic oats grown and milled in Laois. Bags of fibre, zero sugar or salt, and not an additive in sight.",
  "2000000000077":
    "Proper organic oats grown and milled in Laois. Bags of fibre, zero sugar or salt, and not an additive in sight.",
  "2000000000084":
    "Oats tumbled with chia, sunflower and flax seeds, and that is your lot. Massive on fibre with no added sugar or artificial junk.",
  "2000000000091":
    "Just oats and seeds ready for the loaf tin. Heaps of fibre and clean as a whistle, straight from an Irish family mill.",
  "2000000000107":
    "Ceramides NP, AP and EOP with cholesterol help mend your skin barrier while you wash, and mild sugar-based cleansers do the foaming. PEG-150 thickener and phenoxyethanol are the only things holding it back.",
  "2000000000114":
    "A short list built on glycerin and dimethicone to pull in moisture and seal it there. No fragrance, no essential oils, which is exactly what cracked hands want.",
  "2000000000121":
    "Sodium ascorbyl phosphate is a kind, stable vitamin C, but it sits in 31 ingredients with perfume, linalool and sodium metabisulfite. Scent on a brightening serum is a risk for sensitive faces.",
  "2000000000138":
    "Sodium hyaluronate and rice extract hold water in the skin, with no perfume. PEG-40 and propylene glycol cost it a few points, but it's a solid, gentle serum.",
  "2000000000145":
    "Forty ingredients, with gold, mica and tin oxide there for sparkle rather than skin. Perfume plus eight declared scent allergens make it a poor pick if your skin reacts easily.",
  "2000000000152":
    "Shea butter, jojoba, peptides and retinyl palmitate make a decent rich night cream. Added perfume and five declared scent allergens are what keep it out of the top band.",
  "2000000000169":
    "Seaweed gel, aloe and hyaluronic acid cool and hydrate, kept fresh with gentle 1,2-hexanediol instead of phenoxyethanol. A bit of synthetic shimmer and green colour are the only marks against it.",
  "0729016979987":
    "Glycerin and collagen hold water under the eyes, but perfume, methylparaben and a blue dye sit right beside your eyes.",
  "4088600517889":
    "Bamboo stem powder gives a gentle scrub with no plastic microbeads. The foam comes from SLES, which can dry skin out, and it's scented with perfume, so it sits mid-table.",
  // The Irish Craft Soda Company cans (330 ml).
  "5391546010048": "Sparkling water, lemon juice, sugar and citric acid, with no sweeteners, colours or flavourings. A can has about 25 g of sugar, and a drink with that much added sugar can't score above Poor.",
  "5391546010079": "Sparkling water, ginger juice, lemon juice, sugar and citric acid, with no sweeteners, colours or flavourings. A can has about 25 g of sugar, and a drink with that much added sugar can't score above Poor.",
  "330540010079": "Sparkling water, ginger juice, lemon juice, sugar and citric acid, with no sweeteners, colours or flavourings. A can has about 25 g of sugar, and a drink with that much added sugar can't score above Poor.",
  "5391546010093": "Sparkling water, orange juice, sugar and citric acid, with no sweeteners, colours or flavourings. A can has about 26 g of sugar, the most of the four fruit ones.",
  "5391546010055": "Sparkling water, orange, lemon, sugar and citric acid, with no sweeteners, colours or flavourings. A can has about 22 g of sugar, the least in the range, but still too much added sugar to score above Poor.",
  "5391546010109": "Sparkling water, sugar, cola flavouring, caramel colour and citric acid. A can has about 34 g of sugar and there's no juice in this one, so it lands in Bad like any full-sugar cola.",
};

export function productSummary(barcode: string | undefined): string | undefined {
  return barcode ? PRODUCT_SUMMARIES[barcode] : undefined;
}

/**
 * The sentence shown under a food score: curated copy for this barcode first,
 * then the line written once from the product's own label and saved with it.
 * A saved line is dropped as soon as the label facts it was written from
 * change. There is no template fallback: null means the line is not written yet.
 */
export function summaryFor(product: Product, score: SláinteScoreResult): string | null {
  const curated = productSummary(product.barcode);
  if (curated) return curated;
  if (isPlainWater(product)) return plainWaterReasons(product).join(" ");
  if (product.savedSummary && product.savedSummaryKey === summaryKey(product, score)) return product.savedSummary;
  return null;
}

/** Ingredient-scored products describe the label, never promise efficacy or suitability. */
export function ingredientSummaryFor(
  product: Product,
  result: CosmeticScoreResult,
  supplement = false,
): string | null {
  const curated = productSummary(product.barcode);
  if (curated) return curated;
  if (!supplement) return plainCosmeticSummary(product, result);
  if (result.ingredients.length === 0) return null;
  const names = result.ingredients.slice(0, 3).map((item) => item.displayName.toLowerCase());
  const joined =
    names.length === 1 ? names[0] : `${names.slice(0, -1).join(", ")} and ${names.at(-1)}`;
  const flagged =
    result.ingredients.find((item) => item.known && item.concern === "high") ??
    result.ingredients.find((item) => item.known && item.concern === "moderate");
  const start = `The label starts with ${joined}`;
  if (flagged)
    return `${start}; ${flagged.displayName.toLowerCase()} is one of the ingredients behind the attention flags, with its role explained below.`;
  return `${start}; this score looks at the formulation, so check the dose on the pack and whether it suits your needs too.`;
}
