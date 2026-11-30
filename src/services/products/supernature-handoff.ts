import type { Product } from "./types";

/** Owner-supplied label handoff. The covered-almond identity matches the existing catalogue, not an invented barcode. */
export const SUPERNATURE_LABELS = [
  { barcode: "5391534340027", name: "Peanut Butter Cups", pack: 40, kj: 2491, kcal: 597, fat: 47, saturates: 22, carbs: 31, sugars: 24, protein: 8, salt: 0.07, nut: "Peanuts", percentage: 40 },
  { barcode: "5391534340003", name: "Chocolate Hazelnut Clusters", pack: 34, serving: 17, kj: 2600, kcal: 625, fat: 54, saturates: 19, carbs: 28, sugars: 22, protein: 8, salt: 0.06, nut: "Hazelnuts", percentage: 42 },
  { barcode: "5391534340010", name: "Chocolate Covered Hazelnuts", pack: 40, kj: 2592, kcal: 622, fat: 53, saturates: 21, carbs: 31, sugars: 25, protein: 7, salt: 0.06, nut: "Hazelnuts", percentage: 34 },
  { barcode: "5391534340263", name: "Chocolate Hazelnut Butter Cups", pack: 34, kj: 2709, kcal: 649, fat: 54, saturates: 20, carbs: 30, sugars: 26, protein: 9, salt: 0.005, nut: "Hazelnuts", percentage: 40 },
  { barcode: "5391534340256", name: "Chocolate Almond Clusters", pack: 34, kj: 2484, kcal: 595, fat: 49, saturates: 18, carbs: 29, sugars: 25, protein: 11, salt: 0.006, nut: "Almonds", percentage: 42 },
  { barcode: "5391534340270", name: "Chocolate Covered Almonds", pack: 38, kj: 2511, kcal: 601, fat: 49, saturates: 20, carbs: 32, sugars: 28, protein: 9, salt: 0.003, nut: "Almonds", percentage: 34 },
] as const;

export type SupernatureLabel = (typeof SUPERNATURE_LABELS)[number];
export const SUPERNATURE_HANDOFF_NOTE = "Supernature label handoff v1";

export function supernatureProduct(label: SupernatureLabel): Product {
  return {
    id: label.barcode,
    barcode: label.barcode,
    name: label.name,
    brand: "Supernature",
    category: "chocolate confectionery",
    ingredientsText: `${label.nut} (${label.percentage}%), cacao butter, coconut sugar, cacao powder.`,
    additives: [],
    organic: false,
    source: "label_photo",
    nutriments: {
      energyKcal100g: label.kcal,
      fat100g: label.fat,
      saturatedFat100g: label.saturates,
      carbohydrates100g: label.carbs,
      sugars100g: label.sugars,
      protein100g: label.protein,
      salt100g: label.salt,
      categoryTags: ["chocolate confectionery"],
      labels: [],
      ...("serving" in label ? { servingSize: `1 cluster (${label.serving} g)` } : {}),
    },
  };
}