import type { Product } from "@/services/products/types";
import oatsPhoto from "@/assets/journal/cereal-flahavans.jpg.asset.json";
import cornPhoto from "@/assets/journal/cereal-corn-flakes.jpg.asset.json";

// Label examples checked 10 October 2026. These are not saved personal scans.
// No independently verified NOVA classification or organic claim is assigned.
export const cerealExamples: { label: string; product: Product; serving: string; source: string; note?: string }[] = [
  {
    label: "Cereal A", serving: "40 g",
    source: "https://www.thegreatbritishshop.ca/products/flahavan-s-irish-porridge-oats-500g",
    note: "The label declares salt below 0.01 g; the calculation uses 0.01 g as a conservative upper bound.",
    product: {
      id: "journal-flahavans-irish-porridge", barcode: "", name: "Irish Porridge Oats", brand: "Flahavan’s",
      imageUrl: oatsPhoto.url, category: "Breakfast cereals", ingredientsText: "100% Wholegrain Rolled Oats",
      additives: [], organic: false, source: "Verified manufacturer and retailer label",
      nutriments: { energyKcal100g: 371, fat100g: 5.8, saturatedFat100g: 1, sugars100g: 0.9, fibre100g: 8.3, protein100g: 11, salt100g: 0.01 },
    },
  },
  {
    label: "Cereal B", serving: "30 g",
    source: "https://shop.supervalu.ie/product/kellogg%27s-corn-flakes-450-g-id-1914670000",
    product: {
      id: "journal-kelloggs-corn-flakes", barcode: "", name: "Corn Flakes", brand: "Kellogg’s",
      imageUrl: cornPhoto.url, category: "Breakfast cereals",
      ingredientsText: "Maize, BARLEY Malt Extract, Sugar, Salt, Niacin, Iron, Vitamin B6, Riboflavin, Thiamin, Folic Acid, Vitamin D, Vitamin B12",
      additives: [], organic: false, source: "Verified SuperValu retailer label",
      nutriments: { energyKcal100g: 378, fat100g: 0.9, saturatedFat100g: 0.2, sugars100g: 8, fibre100g: 3, protein100g: 7, salt100g: 1.1 },
    },
  },
];