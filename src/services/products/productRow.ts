import { checkNutriments } from "@/services/score/plausibility";
import type { Product } from "./types";

export type ProductRow = {
  barcode: string;
  name: string;
  brand: string | null;
  image_url: string | null;
  category: string | null;
  ingredients_text: string | null;
  nutriments: unknown;
  additives: string[] | null;
  nova_group: number | null;
  source: string;
  updated_at: string;

};

/** Some rows were stored with raw Open Food Facts keys; read those too. */
const RAW_KEY_MAP: Record<string, string> = {
  "energy-kcal_100g": "energyKcal100g",
  sugars_100g: "sugars100g",
  "saturated-fat_100g": "saturatedFat100g",
  salt_100g: "salt100g",
  fiber_100g: "fibre100g",
  fibre_100g: "fibre100g",
  proteins_100g: "protein100g",
  protein_100g: "protein100g",
  fat_100g: "fat100g",
};

function normaliseNutriments(value: unknown): Product["nutriments"] {
  const source = (value ?? {}) as Record<string, unknown>;
  const out: Record<string, unknown> = { ...source };
  for (const [rawKey, key] of Object.entries(RAW_KEY_MAP)) {
    const v = source[rawKey];
    if (out[key] === undefined && typeof v === "number" && Number.isFinite(v)) out[key] = v;
  }
  return out as Product["nutriments"];
}

export function rowToProduct(row: ProductRow): Product {
  const raw = normaliseNutriments(row.nutriments);
  const labels = raw.labels ?? [];
  const checked = checkNutriments({
    name: row.name,
    brand: row.brand ?? undefined,
    category: row.category ?? undefined,
    nutriments: raw,
  });
  return {
    id: row.barcode,
    barcode: row.barcode,
    name: row.name,
    brand: row.brand ?? undefined,
    imageUrl: row.image_url ?? undefined,
    category: row.category ?? undefined,
    ingredientsText: row.ingredients_text ?? undefined,
    additives: row.additives ?? [],
    novaGroup: row.nova_group ?? undefined,
    nutriments: checked.nutriments,
    organic: labels.some((label) => label.includes("organic") || label.includes("bio")),
    source: row.source,
    ...(checked.issues.length > 0 ? { dataWarnings: checked.issues } : {}),
  };
}

export const PRODUCT_COLUMNS =
  "barcode, name, brand, image_url, category, ingredients_text, nutriments, additives, nova_group, source, updated_at";

