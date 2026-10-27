import type { Product } from "@/services/products/types";
import { calculateFoodScore, meetsFoodMinimumData } from "@/services/score/foodScore";

// Label figures as published in the Day 26 and Day 27 articles (retailer listings, 20 October 2026).
// Browser-safe so article examples score through the same engine and minimum-data gate as a scan.
export type ScoreExample = { label: string; product: Product; serving: string; source: string; note?: string };

const p = (x: Omit<Product, "organic" | "additives"> & { additives?: string[] }): Product =>
  ({ organic: false, additives: [], ...x }) as Product;

export const SCORE_EXAMPLES: Record<string, { title: string; intro: string; items: ScoreExample[] }> = {
  yoghurt: {
    title: "A good one and a bad one: real scores",
    intro: "Two pots from the comparison above, run through the same food score you get when you scan a barcode.",
    items: [
      {
        label: "The good one", serving: "150 g",
        source: "https://www.tesco.ie/shop/en-IE/products/288138287",
        product: p({
          id: "journal-glenisk-natural-protein", barcode: "", name: "Fat Free Protein Yoghurt Natural", brand: "Glenisk",
          category: "Yogurts", ingredientsText: "Pasteurised skimmed milk, live yoghurt cultures",
          nutriments: { energyKcal100g: 60, fat100g: 0, saturatedFat100g: 0, sugars100g: 3.5, protein100g: 10, salt100g: 0.13 },
          source: "Tesco Ireland retailer label",
        }),
      },
      {
        label: "The bad one", serving: "150 g",
        source: "https://www.tesco.ie/shop/en-IE/search?query=lindahls%20kvarg%20vanilla",
        note: "Low in sugar on the label, but the sweetness comes from acesulfame K and aspartame.",
        product: p({
          id: "journal-lindahls-kvarg-vanilla", barcode: "", name: "Kvarg Vanilla", brand: "Lindahls",
          category: "Yogurts",
          ingredientsText: "Quark (skimmed milk), water, thickener (modified starch), flavouring, acidity regulator (citric acid), sweeteners (acesulfame K, aspartame), colour (carotenes)",
          additives: ["E1442", "E330", "E950", "E951", "E160a"],
          nutriments: { energyKcal100g: 54, fat100g: 0.2, saturatedFat100g: 0.1, sugars100g: 3.1, protein100g: 10, salt100g: 0.1 },
          source: "Retailer label",
        }),
      },
    ],
  },
  "oat-milk": {
    title: "The actual Sláinte Scores",
    intro: "All four cartons from the table above, run through the same food score you get when you scan a barcode.",
    items: [
      {
        label: "Oatly Barista", serving: "200 ml",
        source: "https://www.tesco.ie/shop/en-IE/products/292990463",
        product: p({
          id: "journal-oatly-barista", barcode: "", name: "Barista Edition Oat Drink", brand: "Oatly", category: "Plant-based drinks",
          ingredientsText: "Oat base (water, oats 10%), rapeseed oil, acidity regulator (dipotassium phosphate), calcium carbonate, iodised salt, vitamins (D2, riboflavin, B12)",
          additives: ["E340"],
          nutriments: { energyKcal100g: 61, fat100g: 3.0, saturatedFat100g: 0.3, sugars100g: 3.4, protein100g: 1.1, salt100g: 0.1 },
          source: "Tesco Ireland retailer label",
        }),
      },
      {
        label: "Alpro Barista Oat", serving: "200 ml",
        source: "https://www.alpro.com/ie/products/drinks/alpro-barista-oat",
        product: p({
          id: "journal-alpro-barista-oat", barcode: "", name: "Barista Oat", brand: "Alpro", category: "Plant-based drinks",
          ingredientsText: "Oat base (water, oat 10%), sunflower oil, chicory root fibre, pea protein, acidity regulator (potassium phosphates), sea salt, vitamins (B2, D2)",
          additives: ["E340"],
          nutriments: { energyKcal100g: 59, fat100g: 3.0, saturatedFat100g: 0.3, sugars100g: 3.3, protein100g: 0.8, salt100g: 0.13 },
          source: "Alpro Ireland label",
        }),
      },
      {
        label: "Flahavan's Barista Oat Drink", serving: "200 ml",
        source: "https://www.tesco.ie/shop/en-IE/products/307161477",
        note: "This is the sunflower oil recipe sold through Tesco Ireland, not the separate Barista Edition on Flahavan's own site.",
        product: p({
          id: "journal-flahavans-barista-oat", barcode: "", name: "Barista Oat Drink", brand: "Flahavan's", category: "Plant-based drinks",
          ingredientsText: "Oat base (water, oats), sunflower oil, acidity regulator (dipotassium phosphate), sea salt",
          additives: ["E340"],
          nutriments: { energyKcal100g: 61, fat100g: 3.1, saturatedFat100g: 0.3, sugars100g: 2.0, protein100g: 0.7, salt100g: 0.1 },
          source: "Tesco Ireland retailer label",
        }),
      },
      {
        label: "Plenish Organic Oat Drink", serving: "200 ml",
        source: "https://www.tesco.com/shop/en-GB/products/309753880",
        note: "Checked through a UK listing; we haven't confirmed this exact carton in Irish shops.",
        product: p({
          id: "journal-plenish-organic-oat", barcode: "", name: "Organic Oat Drink", brand: "Plenish", category: "Plant-based drinks",
          ingredientsText: "Water, organic gluten-free oats (10%), sea salt",
          nutriments: { energyKcal100g: 33, fat100g: 0.3, saturatedFat100g: 0.1, sugars100g: 3.8, protein100g: 0.6, salt100g: 0.1 },
          source: "Tesco UK retailer label",
        }),
      },
    ],
  },
};

export const scoreOf = (product: Product) => (meetsFoodMinimumData(product) ? calculateFoodScore(product) : null);
