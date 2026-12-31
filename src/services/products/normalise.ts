/**
 * Turns a raw open database payload into the richer Sláinte product record plus
 * its ingredient, additive, nutrition and allergen rows. Nothing is invented:
 * a field the source does not carry stays empty and lowers data quality.
 */

import { cleanIngredients } from "./cleanIngredients";
import { additiveCodeFromText } from "@/services/score/additives";
import { classifyCategory } from "./categories";
import { scoreDataQuality, COMPLETENESS_COPY, type QualityResult } from "./dataQuality";
import { normalizeBarcodeStrict } from "./gtin";
import type { AllergenDeclaration } from "./types";

type Raw = Record<string, unknown>;

function num(value: unknown): number | null {
  const n = typeof value === "string" ? Number(value) : typeof value === "number" ? value : NaN;
  return Number.isFinite(n) ? n : null;
}

function text(value: unknown): string | null {
  return typeof value === "string" && value.trim() ? value.trim() : null;
}

function cleanedIngredients(value: unknown): string | null {
  const printed = text(value);
  return printed ? cleanIngredients(printed) || null : null;
}

function tags(value: unknown): string[] {
  return Array.isArray(value) ? (value as unknown[]).filter((v): v is string => typeof v === "string") : [];
}

function cleanTag(tag: string): string {
  return tag.replace(/^[a-z]{2}:/, "").replace(/-/g, " ").trim();
}

/** Small stable fingerprint so we can tell when a source record changed. */
export function fingerprint(value: string): string {
  let hash = 5381;
  for (let i = 0; i < value.length; i += 1) {
    hash = ((hash << 5) + hash + value.charCodeAt(i)) | 0;
  }
  return (hash >>> 0).toString(16);
}

export interface NormalisedIngredient {
  position: number;
  raw_text: string | null;
  normalised_name: string | null;
  percentage: number | null;
  percentage_is_estimated: boolean;
  is_additive: boolean;
  e_number: string | null;
  parent_ingredient: string | null;
  source_confidence: string;
}

/** Splits an ingredient list while respecting brackets, so compounds stay whole. */
export function splitIngredients(input: string): string[] {
  const parts: string[] = [];
  let depth = 0;
  let current = "";
  for (const char of input) {
    if (char === "(" || char === "[") depth += 1;
    if (char === ")" || char === "]") depth = Math.max(0, depth - 1);
    if ((char === "," || char === ";") && depth === 0) {
      parts.push(current);
      current = "";
      continue;
    }
    current += char;
  }
  parts.push(current);
  return parts.map((part) => part.trim()).filter(Boolean);
}

function normaliseName(value: string): string {
  return value
    .replace(/\*+/g, "")
    .replace(/\b\d+(?:[.,]\d+)?\s*%/g, "")
    .replace(/^(?:contains|of which|including)\s+/i, "")
    .replace(/\s{2,}/g, " ")
    .replace(/[.;]$/, "")
    .trim()
    .toLowerCase();
}

function percentOf(value: string): number | null {
  const match = value.match(/(\d+(?:[.,]\d+)?)\s*%/);
  if (!match) return null;
  const parsed = Number(match[1]!.replace(",", "."));
  return Number.isFinite(parsed) ? parsed : null;
}

/**
 * Prefers the source's structured ingredient array, which carries order and
 * declared percentages, and falls back to parsing the printed text.
 */
export function normaliseIngredients(raw: Raw): NormalisedIngredient[] {
  const structured = Array.isArray(raw["ingredients"]) ? (raw["ingredients"] as Raw[]) : [];
  if (structured.length > 0) {
    return structured.map((entry, index) => {
      const label = text(entry["text"]) ?? text(entry["id"]) ?? null;
      const declared = num(entry["percent"]);
      const estimated = declared === null ? num(entry["percent_estimate"]) : null;
      const code = label ? additiveCodeFromText(label) : null;
      return {
        position: index + 1,
        raw_text: label,
        normalised_name: label ? normaliseName(label) : null,
        percentage: declared ?? estimated,
        percentage_is_estimated: declared === null && estimated !== null,
        is_additive: Boolean(code),
        e_number: code,
        parent_ingredient: null,
        source_confidence: "high",
      };
    });
  }

  const printed = cleanedIngredients(raw["ingredients_text"]);
  if (!printed) return [];
  return splitIngredients(printed).map((part, index) => {
    const code = additiveCodeFromText(part);
    return {
      position: index + 1,
      raw_text: part,
      normalised_name: normaliseName(part),
      percentage: percentOf(part),
      percentage_is_estimated: false,
      is_additive: Boolean(code),
      e_number: code,
      parent_ingredient: null,
      source_confidence: "medium",
    };
  });
}

export function normaliseAllergens(raw: Raw): AllergenDeclaration[] {
  const contains = tags(raw["allergens_tags"]).map(cleanTag);
  const traces = tags(raw["traces_tags"]).map(cleanTag);
  const out: AllergenDeclaration[] = [];
  const seen = new Set<string>();
  for (const allergen of contains) {
    if (!allergen || seen.has(`c:${allergen}`)) continue;
    seen.add(`c:${allergen}`);
    out.push({ allergen, status: "contains" });
  }
  for (const allergen of traces) {
    if (!allergen || seen.has(`t:${allergen}`)) continue;
    seen.add(`t:${allergen}`);
    out.push({ allergen, status: "traces" });
  }
  return out;
}

export interface NormalisedNutrition {
  energy_kj_100g: number | null;
  energy_kcal_100g: number | null;
  fat_g_100g: number | null;
  saturated_fat_g_100g: number | null;
  carbohydrate_g_100g: number | null;
  sugars_g_100g: number | null;
  fibre_g_100g: number | null;
  protein_g_100g: number | null;
  salt_g_100g: number | null;
  sodium_g_100g: number | null;
  energy_kj_serving: number | null;
  energy_kcal_serving: number | null;
  fat_g_serving: number | null;
  saturated_fat_g_serving: number | null;
  carbohydrate_g_serving: number | null;
  sugars_g_serving: number | null;
  fibre_g_serving: number | null;
  protein_g_serving: number | null;
  salt_g_serving: number | null;
  sodium_g_serving: number | null;
  serving_size: string | null;
  serving_unit: string | null;
  nutrition_source: string;
  nutrition_confidence: string;
}

export function normaliseNutrition(raw: Raw, source: string): NormalisedNutrition {
  const n = (raw["nutriments"] ?? {}) as Raw;
  const servingSize = text(raw["serving_size"]);
  const per100 = {
    energy_kj_100g: num(n["energy-kj_100g"]),
    energy_kcal_100g: num(n["energy-kcal_100g"]),
    fat_g_100g: num(n["fat_100g"]),
    saturated_fat_g_100g: num(n["saturated-fat_100g"]),
    carbohydrate_g_100g: num(n["carbohydrates_100g"]),
    sugars_g_100g: num(n["sugars_100g"]),
    fibre_g_100g: num(n["fiber_100g"]),
    protein_g_100g: num(n["proteins_100g"]),
    salt_g_100g: num(n["salt_100g"]),
    sodium_g_100g: num(n["sodium_100g"]),
  };
  const filled = Object.values(per100).filter((value) => value !== null).length;

  return {
    ...per100,
    energy_kj_serving: num(n["energy-kj_serving"]),
    energy_kcal_serving: num(n["energy-kcal_serving"]),
    fat_g_serving: num(n["fat_serving"]),
    saturated_fat_g_serving: num(n["saturated-fat_serving"]),
    carbohydrate_g_serving: num(n["carbohydrates_serving"]),
    sugars_g_serving: num(n["sugars_serving"]),
    fibre_g_serving: num(n["fiber_serving"]),
    protein_g_serving: num(n["proteins_serving"]),
    salt_g_serving: num(n["salt_serving"]),
    sodium_g_serving: num(n["sodium_serving"]),
    serving_size: servingSize,
    serving_unit: servingSize ? (/ml|l\b/i.test(servingSize) ? "ml" : "g") : null,
    nutrition_source: source,
    nutrition_confidence: filled >= 7 ? "high" : filled >= 4 ? "medium" : "low",
  };
}

const LICENSES: Record<string, string> = {
  open_food_facts: "Open Database Licence (ODbL), Open Food Facts",
  open_products_facts: "Open Database Licence (ODbL), Open Products Facts",
  open_beauty_facts: "Open Database Licence (ODbL), Open Beauty Facts",
  nura_irish: "Sláinte Irish catalogue, read from the retail pack",
  off_search: "Open Database Licence (ODbL), Open Food Facts",
  usda_fdc: "Public domain, USDA FoodData Central",
  nih_dsld: "Public domain, NIH Dietary Supplement Label Database",
  label_photo: "Read from a label photo added by a Sláinte user",
  community: "Submitted by a Sláinte user",
};

export interface NormalisedProduct {
  product: Record<string, unknown>;
  ingredients: NormalisedIngredient[];
  additives: Array<{ e_number: string; ingredient_position: number | null; detection_method: string; detection_confidence: string }>;
  nutrition: NormalisedNutrition;
  allergens: AllergenDeclaration[];
  quality: QualityResult;
  sourceCategories: string[];
}

export function normaliseProductRecord(input: {
  scannedCode: string;
  raw: Raw;
  source: string;
  sourceUrl: string;
  apiVersion: string;
  fallbackName?: string | null;
  fallbackImage?: string | null;
  additiveTags?: string[];
  /** Which source supplied each field group, for merged records. */
  fieldSources?: Record<string, string>;
  sourcesUsed?: string[];
}): NormalisedProduct {
  const { raw, source } = input;
  const barcode = normalizeBarcodeStrict(text(raw["code"]) ?? input.scannedCode);
  const categoryTags = tags(raw["categories_tags"]).map(cleanTag);
  const name = text(raw["product_name"]) ?? text(raw["product_name_en"]) ?? input.fallbackName ?? null;
  const brands = text(raw["brands"]);
  const brand = brands ? (brands.split(",")[0] ?? "").trim() || null : null;
  const image = text(raw["image_front_url"]) ?? text(raw["image_url"]) ?? input.fallbackImage ?? null;
  const ingredients = normaliseIngredients(raw);
  const allergens = normaliseAllergens(raw);
  const nutrition = normaliseNutrition(raw, source);
  const ingredientsRaw = cleanedIngredients(raw["ingredients_text"]);
  const hasNutrition = [
    nutrition.energy_kcal_100g,
    nutrition.sugars_g_100g,
    nutrition.saturated_fat_g_100g,
    nutrition.salt_g_100g,
    nutrition.protein_g_100g,
    nutrition.fat_g_100g,
  ].some((value) => typeof value === "number");
  const category = classifyCategory({
    categoryTags,
    productName: name ?? undefined,
    brand,
    source,
    ingredientsText: ingredientsRaw,
    hasNutrition,
  });

  const lastModified = num(raw["last_modified_t"]);
  const sourceLastUpdated = lastModified ? new Date(lastModified * 1000).toISOString() : null;

  const additiveCodes = new Map<string, { position: number | null; method: string }>();
  for (const ingredient of ingredients) {
    if (ingredient.e_number && !additiveCodes.has(ingredient.e_number)) {
      additiveCodes.set(ingredient.e_number, { position: ingredient.position, method: "ingredient_list" });
    }
  }
  for (const tag of input.additiveTags ?? []) {
    const code = additiveCodeFromText(tag);
    if (code && !additiveCodes.has(code)) {
      additiveCodes.set(code, { position: null, method: "source_tag" });
    }
  }

  const quality = scoreDataQuality({
    barcodeValid: barcode.valid,
    hasName: Boolean(name),
    hasBrand: Boolean(brand),
    hasImage: Boolean(image),
    hasIngredients: ingredients.length > 0,
    hasNutrition,
    hasAllergens: allergens.length > 0,
    hasCategory: category.category !== "unknown",
    sourceLastUpdated,
  });

  return {
    product: {
      barcode: barcode.canonical || input.scannedCode,
      original_scanned_code: input.scannedCode,
      product_name: name,
      generic_name: text(raw["generic_name"]) ?? text(raw["generic_name_en"]),
      brand,
      brands,
      product_image_url: image,
      product_image_small_url: text(raw["image_front_small_url"]) ?? text(raw["image_small_url"]),
      category: category.category,
      category_confidence: category.confidence,
      categories: text(raw["categories"]) ?? (categoryTags.length ? categoryTags.join(", ") : null),
      countries: text(raw["countries"]),
      countries_tags: tags(raw["countries_tags"]).map(cleanTag).join(", ") || null,
      ingredients_raw: ingredientsRaw,
      ingredients_normalised: ingredients.map((row) => row.normalised_name).filter(Boolean).join(", ") || null,
      ingredients_count: ingredients.length,
      additives_count: additiveCodes.size,
      allergens: allergens.filter((row) => row.status === "contains").map((row) => row.allergen).join(", ") || null,
      traces: allergens.filter((row) => row.status === "traces").map((row) => row.allergen).join(", ") || null,
      nova_group: num(raw["nova_group"]),
      source_nutrition_grade: text(raw["nutriscore_grade"]),
      data_quality_score: quality.score,
      data_completeness: quality.completeness,
      source,
      source_product_id: text(raw["code"]) ?? input.scannedCode,
      source_url: input.sourceUrl,
      source_last_updated: sourceLastUpdated,
      source_schema_version: input.apiVersion,
      source_license: LICENSES[source] ?? "See source database",
      source_attribution: `Data from ${source.replace(/_/g, " ")}`,
      nura_last_checked: new Date().toISOString(),
      ingredients_hash: fingerprint(ingredientsRaw ?? ""),
      nutrition_hash: fingerprint(JSON.stringify(nutrition)),
      field_sources: input.fieldSources ?? {},
      sources_used: (input.sourcesUsed ?? [source]).join(", "),
    },
    ingredients,
    additives: [...additiveCodes.entries()].map(([code, meta]) => ({
      e_number: code,
      ingredient_position: meta.position,
      detection_method: meta.method,
      detection_confidence: meta.method === "ingredient_list" ? "high" : "medium",
    })),
    nutrition,
    allergens,
    quality,
    sourceCategories: categoryTags,
  };
}

export { COMPLETENESS_COPY };
