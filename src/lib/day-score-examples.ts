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
};

export const scoreOf = (product: Product) => (meetsFoodMinimumData(product) ? calculateFoodScore(product) : null);
