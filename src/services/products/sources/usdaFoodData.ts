/**
 * USDA FoodData Central branded foods, used as a fallback when the open food
 * database carries a product but no ingredient list or nutrition panel.
 * Values for branded foods are published per 100 g, which matches Sláinte.
 */

export interface SourceFragment {
  /** Fields shaped like an Open Food Facts record, so the normaliser is reused. */
  raw: Record<string, unknown>;
  source: string;
  sourceName: string;
  url: string;
  /** Which field groups this fragment can fill. */
  provides: Array<"name" | "brand" | "ingredients" | "nutrition" | "serving">;
}

const NUTRIENT_MAP: Record<string, string> = {
  Energy: "energy-kcal_100g",
  Protein: "proteins_100g",
  "Total lipid (fat)": "fat_100g",
  "Fatty acids, total saturated": "saturated-fat_100g",
  "Carbohydrate, by difference": "carbohydrates_100g",
  "Total Sugars": "sugars_100g",
  "Sugars, total including NLEA": "sugars_100g",
  "Fiber, total dietary": "fiber_100g",
  "Sodium, Na": "sodium_100g",
};

interface FdcFood {
  description?: string;
  brandOwner?: string;
  brandName?: string;
  gtinUpc?: string;
  ingredients?: string;
  servingSize?: number;
  servingSizeUnit?: string;
  fdcId?: number;
  publishedDate?: string;
  foodCategory?: string;
  foodNutrients?: Array<{ nutrientName?: string; value?: number; unitName?: string }>;
}

/** Barcode shapes USDA stores: it pads GTINs to 14 digits. */
function codeVariants(barcode: string): string[] {
  const digits = barcode.replace(/\D/g, "");
  const set = new Set<string>([digits, digits.padStart(14, "0"), digits.replace(/^0+/, "")]);
  if (digits.length === 13 && digits.startsWith("0")) set.add(digits.slice(1));
  return [...set].filter(Boolean);
}

function nutriments(food: FdcFood): Record<string, number> {
  const out: Record<string, number> = {};
  for (const entry of food.foodNutrients ?? []) {
    const key = entry.nutrientName ? NUTRIENT_MAP[entry.nutrientName] : undefined;
    if (!key || typeof entry.value !== "number") continue;
    if (key === "sodium_100g") {
      const grams = (entry.unitName ?? "").toUpperCase() === "MG" ? entry.value / 1000 : entry.value;
      out["sodium_100g"] = grams;
      out["salt_100g"] = Math.round(grams * 2.5 * 1000) / 1000;
      continue;
    }
    if (key === "energy-kcal_100g" && (entry.unitName ?? "").toUpperCase() !== "KCAL") continue;
    out[key] = entry.value;
  }
  return out;
}

export async function lookupUsda(barcode: string): Promise<SourceFragment | null> {
  const apiKey = process.env["USDA_FDC_API_KEY"] || "DEMO_KEY";

  for (const code of codeVariants(barcode)) {
    const url =
      `https://api.nal.usda.gov/fdc/v1/foods/search?api_key=${encodeURIComponent(apiKey)}` +
      `&query=${encodeURIComponent(code)}&dataType=Branded&pageSize=5`;

    let body: { foods?: FdcFood[] };
    try {
      const response = await fetch(url, { headers: { Accept: "application/json" } });
      if (!response.ok) continue;
      body = (await response.json()) as { foods?: FdcFood[] };
    } catch {
      continue;
    }

    const digits = code.replace(/^0+/, "");
    const match =
      (body.foods ?? []).find((food) => (food.gtinUpc ?? "").replace(/^0+/, "") === digits) ??
      (body.foods ?? [])[0];
    if (!match) continue;

    const values = nutriments(match);
    const provides: SourceFragment["provides"] = [];
    if (match.description) provides.push("name");
    if (match.brandName || match.brandOwner) provides.push("brand");
    if (match.ingredients) provides.push("ingredients");
    if (Object.keys(values).length > 0) provides.push("nutrition");
    if (match.servingSize) provides.push("serving");
    if (provides.length === 0) continue;

    const serving = match.servingSize
      ? `${Math.round(match.servingSize * 100) / 100} ${match.servingSizeUnit ?? "g"}`
      : null;

    return {
      raw: {
        code: match.gtinUpc ?? barcode,
        product_name: match.description ?? null,
        brands: match.brandName || match.brandOwner || null,
        ingredients_text: match.ingredients ?? null,
        nutriments: values,
        serving_size: serving,
        categories_tags: match.foodCategory ? [`en:${match.foodCategory.toLowerCase()}`] : [],
      },
      source: "usda_fdc",
      sourceName: "USDA FoodData Central",
      url: match.fdcId ? `https://fdc.nal.usda.gov/food-details/${match.fdcId}/nutrients` : url,
      provides,
    };
  }

  return null;
}
