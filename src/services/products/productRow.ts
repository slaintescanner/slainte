import { cleanIngredients } from "./cleanIngredients";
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
  created_at?: string | null;
  last_scanned_at?: string | null;
  summary?: string | null;
  summary_key?: string | null;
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
  carbohydrates_100g: "carbohydrates100g",
  carbohydrates: "carbohydrates100g",
};

const isNum = (v: unknown): v is number => typeof v === "number" && Number.isFinite(v);
const first = (src: Record<string, unknown>, keys: string[]) => keys.map((k) => src[k]).find(isNum);

/**
 * Fill panel values only where the label already implies them: salt from
 * declared sodium, kcal from declared kJ or from fat, carbs and protein,
 * saturates of 0 when total fat is 0, sugars of 0 when carbohydrate is 0.
 * Nothing is guessed: a value with no basis on the label stays missing.
 */
export function normaliseNutriments(value: unknown): Product["nutriments"] {
  const source = (value ?? {}) as Record<string, unknown>;
  const out: Record<string, unknown> = { ...source };
  for (const [rawKey, key] of Object.entries(RAW_KEY_MAP)) {
    const v = source[rawKey];
    if (out[key] === undefined && isNum(v)) out[key] = v;
  }
  if (!isNum(out["salt100g"])) {
    const sodium = first(source, ["sodium100g", "sodium_100g"]);
    if (sodium !== undefined) out["salt100g"] = Math.round(sodium * 2.5 * 1000) / 1000;
  }
  if (!isNum(out["energyKcal100g"])) {
    const kj = first(source, ["energyKj100g", "energy-kj_100g", "energy_100g"]);
    const carbs = first(source, ["carbohydrates100g", "carbohydrates_100g"]);
    if (kj !== undefined) out["energyKcal100g"] = Math.round((kj / 4.184) * 10) / 10;
    else if (isNum(out["fat100g"]) && isNum(out["protein100g"]) && carbs !== undefined)
      out["energyKcal100g"] = Math.round(out["fat100g"] * 9 + (carbs + out["protein100g"]) * 4);
  }
  if (!isNum(out["saturatedFat100g"]) && out["fat100g"] === 0) out["saturatedFat100g"] = 0;
  if (!isNum(out["sugars100g"]) && first(source, ["carbohydrates100g", "carbohydrates_100g"]) === 0)
    out["sugars100g"] = 0;
  return out as Product["nutriments"];
}

export function rowToProduct(row: ProductRow): Product {
  const raw = normaliseNutriments(row.nutriments);
  const labels = raw.labels ?? [];
  const photoSalt = (row.nutriments as Record<string, unknown> | null)?.["labelPhotoSalt100g"];
  const saltConfirmed = isNum(photoSalt) && photoSalt === raw.salt100g;
  const meta = { name: row.name, brand: row.brand ?? undefined, category: row.category ?? undefined, saltConfirmed };
  let checked = checkNutriments({ ...meta, nutriments: raw });
  // A dropped calorie figure (often kJ or a typo) is rebuilt from the label's own
  // fat, carbohydrate and protein, then re-checked like any other value.
  const carbs = first(raw as Record<string, unknown>, ["carbohydrates100g", "carbohydrates_100g"]);
  const n = checked.nutriments;
  if (!isNum(n.energyKcal100g) && isNum(n.fat100g) && isNum(n.protein100g) && carbs !== undefined) {
    const rebuilt = { ...raw, energyKcal100g: Math.round(n.fat100g * 9 + (carbs + n.protein100g) * 4) };
    const again = checkNutriments({ ...meta, nutriments: rebuilt });
    if (isNum(again.nutriments.energyKcal100g)) checked = { ...again, issues: [...checked.issues, ...again.issues] };
  }
  return {
    id: row.barcode,
    barcode: row.barcode,
    name: row.name,
    brand: row.brand ?? undefined,
    imageUrl: row.image_url ?? undefined,
    category: row.category ?? undefined,
    ingredientsText: row.ingredients_text ? cleanIngredients(row.ingredients_text) : undefined,
    additives: row.additives ?? [],
    novaGroup: row.nova_group ?? undefined,
    nutriments: checked.nutriments,
    organic: labels.some((label) => label.includes("organic") || label.includes("bio")),
    source: row.source,
    ...(row.created_at ? { createdAt: row.created_at } : {}),
    ...(row.last_scanned_at ? { lastScannedAt: row.last_scanned_at } : {}),
    ...(row.summary && row.summary_key ? { savedSummary: row.summary, savedSummaryKey: row.summary_key } : {}),
    ...(checked.issues.length > 0 ? { dataWarnings: checked.issues } : {}),
  };
}

export const PRODUCT_COLUMNS =
  "barcode, name, brand, image_url, category, ingredients_text, nutriments, additives, nova_group, source, updated_at, created_at, last_scanned_at, summary, summary_key";

