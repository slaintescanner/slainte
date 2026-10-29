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
  "protein-puddings": {
    title: "The actual Sláinte Scores",
    intro: "All five pots from the table above, run through the same food score you get when you scan a barcode.",
    items: [
      {
        label: "Lidl Milbona High Protein Chocolate Pudding", serving: "200 g",
        source: "https://item.ie/p/milbona-high-protein-pudding-188969",
        product: p({
          id: "journal-milbona-protein-pudding-choc", barcode: "4056489920052", name: "High Protein Pudding Chocolate", brand: "Milbona", category: "Dairy desserts",
          ingredientsText: "Skim milk 86.62%, milk protein 6.2%, cream 3.5%, low fat cocoa powder 1.9%, modified starch 1.2%, carrageenan 0.23%, sodium carboxymethylcellulose (cellulose gum) 0.23%, natural flavouring, lactase, acesulfame K, sucralose",
          additives: ["E1404", "E407", "E466", "E950", "E955"],
          nutriments: { energyKcal100g: 81, fat100g: 1.6, saturatedFat100g: 1.0, sugars100g: 4.8, fibre100g: 0.7, protein100g: 10, salt100g: 0.28 },
          source: "Irish retailer label listing",
        }),
      },
      {
        label: "Aldi Brooklea Chocolate Protein Pudding", serving: "200 g",
        source: "https://www.aldi.co.uk/product/brooklea-chocolate-flavour-protein-pudding-000000000404847001",
        note: "Checked through Aldi's UK label; Aldi says suppliers can vary, so check the Irish pot.",
        product: p({
          id: "journal-brooklea-protein-pudding-choc", barcode: "4088600496658", name: "Chocolate Flavour Protein Pudding", brand: "Brooklea", category: "Dairy desserts",
          ingredientsText: "Skimmed milk, milk protein (8%), whipping cream (milk), cocoa powder (1.5%), modified starch, thickeners: carrageenan, sodium carboxy methyl cellulose, low fat cocoa powder, lactase, flavouring, sweeteners: acesulfame K, sucralose",
          additives: ["E1404", "E407", "E466", "E950", "E955"],
          nutriments: { energyKcal100g: 79, fat100g: 1.6, saturatedFat100g: 1.1, sugars100g: 4.6, fibre100g: 0, protein100g: 10, salt100g: 0.17 },
          source: "Aldi UK label",
        }),
      },
      {
        label: "Danone GetPRO Chocolate and Hazelnut Pudding", serving: "180 g",
        source: "https://www.tesco.ie/shop/en-IE/products/315077323",
        product: p({
          id: "journal-getpro-pudding-choc-hazelnut", barcode: "5060360507590", name: "GetPRO Chocolate Hazelnut Pudding", brand: "Danone", category: "Dairy desserts",
          ingredientsText: "Skimmed milk (86%), milk protein, modified maize starch, cream (milk), fat reduced cocoa powder, trimagnesium citrate, flavouring, stabiliser (sodium phosphates), emulsifier (polyphosphates), salt, sweetener (sucralose)",
          additives: ["E1404", "E345", "E339", "E452", "E955"],
          nutriments: { energyKcal100g: 76, fat100g: 0.9, saturatedFat100g: 0.6, sugars100g: 4.4, fibre100g: 0.5, protein100g: 10, salt100g: 0.31 },
          source: "Tesco Ireland retailer label",
        }),
      },
      {
        label: "Lindahls Chocolate Protein Pudding", serving: "140 g",
        source: "https://shop.supervalu.ie/product/lindahls-protein-pudding-chocolate-140-g-1840930001",
        product: p({
          id: "journal-lindahls-protein-pudding-choc", barcode: "3023290038918", name: "Protein Pudding Chocolate", brand: "Lindahls", category: "Dairy desserts",
          ingredientsText: "Skimmed milk (86%), milk protein, modified starch, fat reduced cocoa powder (2.0%), thickener (pectins), sweeteners (acesulfame K, sucralose)",
          additives: ["E1404", "E440", "E950", "E955"],
          nutriments: { energyKcal100g: 75, fat100g: 0.4, saturatedFat100g: 0.2, sugars100g: 4.6, protein100g: 10, salt100g: 0.14 },
          source: "SuperValu Ireland retailer label",
        }),
      },
      {
        label: "Glenisk 0% Fat Natural Protein Yoghurt", serving: "200 g",
        source: "https://shop.supervalu.ie/product/glenisk-0-fat-natural-protein-yogurt-500-g-id-1443416000",
        product: p({
          id: "journal-glenisk-natural-protein-500", barcode: "", name: "0% Fat Natural Protein Yoghurt", brand: "Glenisk",
          category: "Yogurts", ingredientsText: "Pasteurised skimmed milk, live yoghurt cultures",
          nutriments: { energyKcal100g: 60, fat100g: 0, saturatedFat100g: 0, sugars100g: 3.5, protein100g: 10, salt100g: 0.13 },
          source: "SuperValu Ireland retailer label",
        }),
      },
    ],
  },
};

export const scoreOf = (product: Product) => (meetsFoodMinimumData(product) ? calculateFoodScore(product) : null);
