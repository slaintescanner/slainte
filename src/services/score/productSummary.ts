import type { Product } from "@/services/products/types";
import type { SláinteScoreResult } from "./types";
import { dynamicSummary } from "./dynamicCopy";

/**
 * Short curated summaries shown under the score, keyed by barcode. Each one is
 * written from that product's verified label only. Display only: the score is
 * never changed by anything here. Products without curated copy get a summary
 * written from their own label instead.
 */
const PRODUCT_SUMMARIES: Record<string, string> = {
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
    "Nothing but organic gluten free porridge oats, with 10.8 g of fibre per 100 g and no added sugar or salt, from an Irish mill.",
  "2000000000077":
    "Nothing but organic gluten free porridge oats, with 10.8 g of fibre per 100 g and no added sugar or salt, from an Irish mill.",
  "2000000000084":
    "Oats with chia, sunflower and flax seeds give it 14.6 g of fibre per 100 g, with no added sugar and nothing artificial.",
  "2000000000091":
    "A dry mix of oats, chia, sunflower and flax seeds with 14.6 g of fibre per 100 g and no additives, from an Irish mill.",
};

export function productSummary(barcode: string | undefined): string | undefined {
  return barcode ? PRODUCT_SUMMARIES[barcode] : undefined;
}

/**
 * The sentence shown under a food score: curated copy for this barcode first,
 * then a summary written from the product's own label. Every scored product is
 * offered one, whatever date it joined the catalogue.
 */
export function summaryFor(product: Product, score: SláinteScoreResult): string | null {
  return productSummary(product.barcode) ?? dynamicSummary(product, score) ?? null;
}
