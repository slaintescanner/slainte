import type { Product } from "@/services/products/types";
import { calculateFoodScore, meetsFoodMinimumData } from "@/services/score/foodScore";
import { SCORE_EXAMPLES } from "./day-score-examples";

// Day 30 finale. Records copied from the Sláinte catalogue (by barcode) or from labels
// already verified for earlier Journal articles, and scored live by the production food engine.
// Snapshot taken 26 October 2026. Re-copy a record here if the catalogue row changes.
export const DAY30_SNAPSHOT = "26 October 2026";

export type Day30Item = {
  product: Product;
  /** Where the label figures come from, shown under each card. */
  record: string;
  /** Pack or portion used for the equal-serving comparison. */
  note?: string;
};

export type Day30Pair = {
  id: string;
  title: string;
  unit: "100g" | "100ml";
  /** Equal serving in grams or millilitres for the side-by-side portion line. */
  serving: number;
  servingLabel: string;
  crossCategory?: boolean;
  a: Day30Item | null;
  b: Day30Item | null;
  /** Why an item is missing, shown instead of a card. */
  awaiting?: string;
};

const p = (x: Omit<Product, "organic" | "additives" | "source"> & { additives?: string[]; source?: string }): Product =>
  ({ organic: false, additives: [], source: "Sláinte catalogue record", ...x }) as Product;

const cat = (barcode: string) => `Sláinte catalogue record, barcode ${barcode}`;
const yog = SCORE_EXAMPLES["yoghurt"]!.items;

export const DAY30_PAIRS: Day30Pair[] = [
  {
    id: "01", title: "Breakfast cereal", unit: "100g", serving: 40, servingLabel: "40 g bowl",
    a: { record: cat("5099801003315"), product: p({ id: "d30-flahavans-organic", barcode: "5099801003315", name: "Organic Porridge Oats", brand: "Flahavan's", category: "Breakfast cereals", novaGroup: 1, ingredientsText: "100% Organic Wholegrain Rolled Oats", nutriments: { energyKcal100g: 370, fat100g: 5.75, saturatedFat100g: 1, sugars100g: 1, fibre100g: 8.25, protein100g: 11.25, salt100g: 0.125 } }) },
    b: { record: cat("5059319036779"), product: p({ id: "d30-coco-pops", barcode: "5059319036779", name: "Coco Pops", brand: "Kellogg's", category: "Breakfast cereals", novaGroup: 4, ingredientsText: "Rice, sugar, glucose syrup, fat reduced cocoa powder, salt, cocoa mass, barley malt extract, flavourings, niacin, iron, vitamin B6, riboflavin, thiamin, folic acid, vitamin D, vitamin B12", nutriments: { energyKcal100g: 386, fat100g: 1.9, saturatedFat100g: 0.9, sugars100g: 17, fibre100g: 3.8, protein100g: 6.3, salt100g: 0.65 } }) },
  },
  {
    id: "02", title: "Muesli and granola", unit: "100g", serving: 45, servingLabel: "45 g bowl",
    a: { record: cat("02981444"), product: p({ id: "d30-hi8", barcode: "02981444", name: "Hi8 Original Muesli", brand: "Flahavan's", category: "Breakfast cereals", novaGroup: 3, additives: ["E220"], ingredientsText: "Wholegrain Cereals (61%) (Wholegrain Rolled Oats, Wheat Flakes, Rye Flakes), Dried Fruit (32%) (Raisins (Raisins, Sunflower Oil), Apricots (Apricots, Rice Flour, Sulphur Dioxide), Chopped Dates (Dates, Rice Flour)), Seeds (5%) (Sunflower Seeds, Pumpkin Seeds), Oat Flour", nutriments: { energyKcal100g: 360, fat100g: 5.2, saturatedFat100g: 1.4, sugars100g: 21, fibre100g: 5.3, protein100g: 11, salt100g: 0 } }) },
    b: { record: cat("5099801000772"), product: p({ id: "d30-fruit-nut-granola", barcode: "5099801000772", name: "Original Fruit & Nut Granola", brand: "Flahavan's", category: "Breakfast cereals", novaGroup: 4, ingredientsText: "Wholegrain Oats, Dried Fruit (Raisins (raisins, sunflower oil), Sultanas (sultanas, sunflower oil), Cranberries (cranberries, sugar, sunflower oil)), Nuts, Sugar, Rapeseed Oil, Coconut, Honey, Natural flavouring", nutriments: { energyKcal100g: 483, fat100g: 24, saturatedFat100g: 4.3, sugars100g: 24, fibre100g: 5.5, protein100g: 13, salt100g: 0.1, fruitVegetablePulse100g: 21.3 } }) },
  },
  {
    id: "03", title: "Irish protein yoghurt", unit: "100g", serving: 150, servingLabel: "150 g pot",
    a: { record: "Tesco Ireland retailer label, checked 20 October 2026", product: yog[0]!.product },
    b: { record: cat("5099649003447"), note: "The catalogue label for this pot lists 8.8 g sugars per 100 g; our Day 27 retailer snapshot showed 10 g. Batches and listings can differ.", product: p({ id: "d30-glenisk-vanilla", barcode: "5099649003447", name: "Protein Yoghurt Vanilla", brand: "Glenisk", category: "Yogurts", novaGroup: 4, additives: ["E440"], ingredientsText: "Organic Skimmed Milk, Organic Cane Sugar, Water, Organic Maize Starch, Natural Vanilla Flavouring, Gelling Agent (Pectin), Cultures (Lactobacillus bulgaricus, Streptococcus thermophilus, Lactobacillus rhamnosus), Organic Vanilla Pods (0.01%), Organic Lemon Juice Concentrate, Organic Vanilla Extract (0.01%)", nutriments: { energyKcal100g: 81, fat100g: 0, saturatedFat100g: 0, sugars100g: 8.8, fibre100g: 0.5, protein100g: 9, salt100g: 0.09 } }) },
  },
  {
    id: "04", title: "High-protein dairy", unit: "100g", serving: 150, servingLabel: "150 g pot",
    a: { record: cat("5201054017517"), product: p({ id: "d30-fage-0", barcode: "5201054017517", name: "Total 0% Greek Recipe Yoghurt", brand: "FAGE", category: "Yogurts", novaGroup: 1, ingredientsText: "Pasteurised skimmed milk, live active yoghurt cultures (L. Bulgaricus, S. Thermophilus, L. Acidophilus, Bifidus, L. Casei)", nutriments: { energyKcal100g: 54, fat100g: 0, saturatedFat100g: 0, sugars100g: 3, protein100g: 10.3, salt100g: 0.1 } }) },
    b: { record: cat("3023290018415"), product: p({ id: "d30-lindahls-vanilla", barcode: "3023290018415", name: "Kvarg Vanilla", brand: "Lindahls", category: "Yogurts", novaGroup: 4, additives: ["E1442", "E160a", "E950", "E951", "E330"], ingredientsText: "Pasteurised skimmed milk, water, lactic cultures, natural vanilla flavouring, modified maize starch, colour (carotenes), sweeteners (acesulfame K, aspartame), acidity regulator (citric acid)", nutriments: { energyKcal100g: 55, fat100g: 0.2, saturatedFat100g: 0.1, sugars100g: 3.1, fibre100g: 0, protein100g: 10, salt100g: 0.1 } }) },
  },
  {
    id: "05", title: "Protein bars", unit: "100g", serving: 0, servingLabel: "whole bar",
    a: { record: cat("5391532124278"), note: "One bar is 55 g.", product: p({ id: "d30-fulfil-brownie", barcode: "5391532124278", name: "Chocolate Brownie Vitamin & Protein Bar 55g", brand: "Fulfil", category: "Protein bars", novaGroup: 4, additives: ["E965", "E955", "E322", "E422"], ingredientsText: "Protein blend (milk protein, hydrolysed collagen), sweeteners (maltitol, maltitol syrup, sucralose), cream flavoured layer (soluble corn fibre, milk protein, cocoa mass, sweetener (maltitol), fat reduced cocoa, cocoa butter, flavourings, emulsifier (soya lecithin)), minerals (potassium chloride), humectant (glycerol), cocoa butter, no added sugar chocolate drops with sweetener (cocoa mass, sweetener (maltitol), emulsifier, fat reduced cocoa, natural vanilla flavouring), cocoa mass, fat reduced cocoa, soya oil, flavourings, emulsifiers (soya lecithin), vitamins", nutriments: { energyKcal100g: 338, fat100g: 11.4, saturatedFat100g: 5.9, sugars100g: 2, fibre100g: 4.6, protein100g: 34.4, salt100g: 0.23 } }) },
    b: { record: cat("5060221201858"), note: "One bar is 60 g.", product: p({ id: "d30-grenade-mint", barcode: "5060221201858", name: "Carb Killa Dark Chocolate Mint 60g", brand: "Grenade", category: "Protein bars", novaGroup: 4, additives: ["E965", "E955", "E322", "E422", "E1200", "E170"], ingredientsText: "Protein blend (milk protein, calcium caseinate (milk), whey protein (milk)), dark chocolate with sweetener (21%) (cocoa mass, sweetener: maltitol, cocoa butter, milk fats, emulsifier: soya lecithin, natural flavouring), sweeteners (maltitol, sucralose), bovine collagen hydrolysate, humectant: glycerol, bulking agent: polydextrose, soya crispies (soya protein, tapioca starch, salt), soya oil, reduced fat cocoa powder, flavourings, colour: calcium carbonate", nutriments: { energyKcal100g: 337, fat100g: 11, saturatedFat100g: 5.7, sugars100g: 0.7, fibre100g: 5.1, protein100g: 36.7, salt100g: 0.41 } }) },
  },
  {
    id: "06", title: "Irish crisps", unit: "100g", serving: 25, servingLabel: "25 g bag",
    awaiting: "We swapped Keogh's Sour Cream & Onion for Keogh's Atlantic Sea Salt & Balsamic Vinegar, because the sour cream bag had no complete nutrition panel in our records.",
    a: { record: cat("5011096011059"), product: p({ id: "d30-tayto", barcode: "5011096011059", name: "Cheese & Onion Crisps", brand: "Tayto", category: "Crisps", additives: ["E160c", "E100", "E392"], ingredientsText: "Potato, Vegetable Oil (Sunflower, Rapeseed in varying proportions), Cheese & Onion Flavour (Onion Powder, Yeast Powder, Natural Flavourings, Salt, Dextrose, Starch, Cheese Powder (Contains Whey Powder) (MILK), Sugar, Yeast Extract, Colours (Paprika Extract, Curcumin), Antioxidant (Rosemary Extract))", nutriments: { energyKcal100g: 523, fat100g: 31, saturatedFat100g: 2.7, sugars100g: 2.1, protein100g: 6.3, salt100g: 1.4 } }) },
    b: { record: cat("5391527730316"), product: p({ id: "d30-keoghs-balsamic", barcode: "5391527730316", name: "Crinkle Cut Atlantic Sea Salt & Balsamic Vinegar", brand: "Keogh's", category: "Crisps", novaGroup: 3, additives: ["E330"], ingredientsText: "Potatoes (62%), Sunflower Oil, Dried Balsamic Vinegar, Sea Salt, Rice Flour, Sugar, Dried Apple Balsamic Vinegar, Acidity Regulator: Citric Acid, Dried Spirit Vinegar, Yeast Extract", nutriments: { energyKcal100g: 520, fat100g: 29.5, saturatedFat100g: 2.6, sugars100g: 3.2, fibre100g: 3.6, protein100g: 5.8, salt100g: 2.13 } }) },
  },
  {
    id: "07", title: "Toast spreads", unit: "100g", serving: 15, servingLabel: "15 g spread", crossCategory: true,
    a: { record: cat("3017620422003"), product: p({ id: "d30-nutella", barcode: "3017620422003", name: "Hazelnut Spread", brand: "Nutella", category: "Sweet spreads", novaGroup: 4, additives: ["E322"], ingredientsText: "Sugar, palm oil, hazelnuts 13%, fat-reduced cocoa 7.4%, skimmed milk powder 6.6%, whey powder, emulsifier: lecithins (soya), vanillin", nutriments: { energyKcal100g: 539, fat100g: 30.9, saturatedFat100g: 10.6, sugars100g: 56.3, protein100g: 6.3, salt100g: 0.107 } }) },
    b: { record: cat("5013665113133"), product: p({ id: "d30-whole-earth-crunchy", barcode: "5013665113133", name: "Crunchy Peanut Butter", brand: "Whole Earth", category: "Peanut butters", ingredientsText: "Roasted peanuts (97%), sustainable palm oil, sea salt", nutriments: { energyKcal100g: 643, fat100g: 54.3, saturatedFat100g: 7.9, sugars100g: 3.8, fibre100g: 6.7, protein100g: 27.7, salt100g: 1.08 } }) },
  },
  {
    id: "08", title: "Soft drinks", unit: "100ml", serving: 330, servingLabel: "330 ml can",
    a: { record: cat("5449000051547"), product: p({ id: "d30-coke", barcode: "5449000051547", name: "Original Taste", brand: "Coca-Cola", category: "Soft drinks", novaGroup: 4, additives: ["E150d", "E338"], ingredientsText: "Carbonated Water, Sugar, Colour (Caramel E150d), Acid (Phosphoric Acid), Natural Flavourings including Caffeine", nutriments: { energyKcal100g: 42, fat100g: 0, saturatedFat100g: 0, sugars100g: 10.6, fibre100g: 0, protein100g: 0, salt100g: 0 } }) },
    b: { record: cat("5449000669902"), product: p({ id: "d30-coke-zero", barcode: "5449000669902", name: "Zero Sugar", brand: "Coca-Cola", category: "Soft drinks", novaGroup: 4, additives: ["E150d", "E338", "E951", "E950", "E331"], ingredientsText: "Carbonated water, colour (caramel E150d), phosphoric acid, sweeteners (aspartame, acesulfame K), natural flavourings including caffeine, acidity regulator (sodium citrate)", nutriments: { energyKcal100g: 0, fat100g: 0, saturatedFat100g: 0, sugars100g: 0, protein100g: 0, salt100g: 0.02 } }) },
  },
  {
    id: "09", title: "Pasta sauces", unit: "100g", serving: 125, servingLabel: "125 g portion",
    a: { record: "Tesco.com label for Tesco Bolognese Pasta Sauce Jar 500g, checked 26 October 2026", product: p({ id: "d30-tesco-bolognese", barcode: "5000462162617", name: "Bolognese Pasta Sauce 500g", brand: "Tesco", category: "Pasta sauces", novaGroup: 3, ingredientsText: "Tomato (67%), Tomato Purée (24%), Sugar, Onion, Cornflour, Sunflower Oil, Salt, Onion Powder, Concentrated Lemon Juice, Herbs, Garlic Purée", nutriments: { energyKcal100g: 39, fat100g: 0.7, saturatedFat100g: 0.1, sugars100g: 5.4, fibre100g: 1.7, protein100g: 1.5, salt100g: 0.62 } }) },
    b: { record: "Dolmio UK label for Dolmio Original Sauce for Bolognese, checked 26 October 2026", note: "Dolmio's own label lists 1.1 g fibre and 0.67 g salt per 100 g; the Day 25 retailer snapshot showed 1.3 g and 0.69 g.", product: p({ id: "d30-dolmio-bolognese", barcode: "4002359019999", name: "Original Sauce for Bolognese", brand: "Dolmio", category: "Pasta sauces", novaGroup: 4, additives: ["E330"], ingredientsText: "Tomatoes (83%), Double Concentrated Tomato Paste (7.0%), Onion, Modified Maize Starch, Sugar, Salt, Sunflower Oil, Basil, Garlic, Acidity Regulator (Citric Acid), Parsley, Spice, Natural Flavouring, Herb", nutriments: { energyKcal100g: 45, fat100g: 0.6, saturatedFat100g: 0.1, sugars100g: 5.4, fibre100g: 1.1, protein100g: 1.3, salt100g: 0.67 } }) },
  },
  {
    id: "10", title: "Pour-on sweeteners", unit: "100g", serving: 15, servingLabel: "15 g drizzle",
    a: { record: cat("5000119004475"), product: p({ id: "d30-tesco-honey", barcode: "5000119004475", name: "Clear Honey", brand: "Tesco", category: "Honey", ingredientsText: "Honey", nutriments: { energyKcal100g: 327, fat100g: 0, saturatedFat100g: 0, sugars100g: 81, fibre100g: 0.5, protein100g: 0.5, salt100g: 0.03 } }) },
    b: { record: cat("5059697731846"), product: p({ id: "d30-tesco-maple", barcode: "5059697731846", name: "Finest Grade A Dark Maple Syrup", brand: "Tesco", category: "Syrups", ingredientsText: "Maple syrup", nutriments: { energyKcal100g: 261, fat100g: 0, saturatedFat100g: 0, sugars100g: 61, fibre100g: 0, protein100g: 0.2, salt100g: 0.01 } }) },
  },
];

export const day30Score = (product: Product) => (meetsFoodMinimumData(product) ? calculateFoodScore(product) : null);

export type Day30Result = { pair: Day30Pair; item: Day30Item; score: number; band: string };

export function day30Results(): Day30Result[] {
  const out: Day30Result[] = [];
  for (const pair of DAY30_PAIRS) {
    for (const item of [pair.a, pair.b]) {
      if (!item) continue;
      const s = day30Score(item.product);
      if (s) out.push({ pair, item, score: s.score, band: s.band });
    }
  }
  return out;
}

export function day30Gaps() {
  return DAY30_PAIRS.flatMap((pair) => {
    if (!pair.a || !pair.b || pair.crossCategory) return [];
    const a = day30Score(pair.a.product);
    const b = day30Score(pair.b.product);
    if (!a || !b) return [];
    return [{ pair, a: a.score, b: b.score, gap: Math.abs(a.score - b.score) }];
  });
}
