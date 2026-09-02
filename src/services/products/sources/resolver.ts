/**
 * Source resolver. The open food database stays the first stop; when the record
 * it returns is missing an ingredient list or a nutrition panel, Nura keeps
 * looking in USDA FoodData Central and the NIH supplement label database and
 * merges the missing pieces in field by field. Every field group records where
 * it came from, so a merged record stays auditable.
 */

import { lookupProductRaw, type RawLookup } from "../openFoodFactsAdapter";
import { lookupUsda, type SourceFragment } from "./usdaFoodData";
import { lookupDsld } from "./dsld";

export type FieldGroup = "name" | "brand" | "image" | "ingredients" | "nutrition" | "allergens" | "serving";
export type FieldSources = Partial<Record<FieldGroup, string>>;

export interface ResolvedLookup extends RawLookup {
  fieldSources: FieldSources;
  sourcesUsed: string[];
}

function hasIngredients(raw: Record<string, unknown>): boolean {
  const structured = raw["ingredients"];
  if (Array.isArray(structured) && structured.length > 0) return true;
  const text = raw["ingredients_text"];
  return typeof text === "string" && text.trim().length > 2;
}

function hasNutrition(raw: Record<string, unknown>): boolean {
  const n = (raw["nutriments"] ?? {}) as Record<string, unknown>;
  return ["energy-kcal_100g", "sugars_100g", "fat_100g", "proteins_100g"].some((key) => {
    const value = n[key];
    return typeof value === "number" && Number.isFinite(value);
  });
}

function hasText(raw: Record<string, unknown>, key: string): boolean {
  const value = raw[key];
  return typeof value === "string" && value.trim().length > 0;
}

/** Fills only the gaps: a field already carried by the first source is untouched. */
function merge(base: RawLookup, fragment: SourceFragment, sources: FieldSources): void {
  const raw = base.raw as Record<string, unknown>;

  if (fragment.provides.includes("ingredients") && !hasIngredients(raw)) {
    raw["ingredients_text"] = fragment.raw["ingredients_text"];
    delete raw["ingredients"];
    sources.ingredients = fragment.source;
  }
  if (fragment.provides.includes("nutrition") && !hasNutrition(raw)) {
    raw["nutriments"] = { ...(raw["nutriments"] as object), ...(fragment.raw["nutriments"] as object) };
    sources.nutrition = fragment.source;
  }
  if (fragment.provides.includes("name") && !hasText(raw, "product_name")) {
    raw["product_name"] = fragment.raw["product_name"];
    sources.name = fragment.source;
  }
  if (fragment.provides.includes("brand") && !hasText(raw, "brands")) {
    raw["brands"] = fragment.raw["brands"];
    sources.brand = fragment.source;
  }
  if (fragment.provides.includes("serving") && !hasText(raw, "serving_size")) {
    raw["serving_size"] = fragment.raw["serving_size"];
    sources.serving = fragment.source;
  }
}

function fragmentToLookup(barcode: string, fragment: SourceFragment): ResolvedLookup {
  const raw = fragment.raw;
  const name = typeof raw["product_name"] === "string" ? (raw["product_name"] as string) : "";
  const brands = typeof raw["brands"] === "string" ? (raw["brands"] as string) : undefined;
  const ingredientsText =
    typeof raw["ingredients_text"] === "string" ? (raw["ingredients_text"] as string) : undefined;

  const fieldSources: FieldSources = {};
  for (const group of fragment.provides) fieldSources[group] = fragment.source;

  return {
    product: {
      id: barcode,
      barcode,
      name: name || brands || "Unnamed product",
      ...(brands ? { brand: brands.split(",")[0]?.trim() } : {}),
      ...(ingredientsText ? { ingredientsText } : {}),
      additives: [],
      nutriments: {},
      organic: false,
      source: fragment.source,
    },
    raw,
    source: fragment.source,
    host: new URL(fragment.url).host,
    matchedCode: barcode,
    url: fragment.url,
    apiVersion: "v2",
    fieldSources,
    sourcesUsed: [fragment.source],
  };
}

/**
 * Looks a barcode up across every source Nura knows, newest gaps last.
 * Returns null only when no source carries the product at all.
 */
export async function resolveProduct(barcode: string): Promise<ResolvedLookup | null> {
  let base: RawLookup | null = null;
  let networkError: unknown = null;

  try {
    base = await lookupProductRaw(barcode);
  } catch (error) {
    networkError = error;
  }

  const fallbacks: Array<() => Promise<SourceFragment | null>> = [
    () => lookupUsda(barcode),
    () => lookupDsld(barcode),
  ];

  if (!base) {
    for (const run of fallbacks) {
      try {
        const fragment = await run();
        if (fragment) return fragmentToLookup(barcode, fragment);
      } catch (error) {
        networkError = error;
      }
    }
    if (networkError) throw networkError;
    return null;
  }

  const raw = base.raw as Record<string, unknown>;
  const fieldSources: FieldSources = {};
  if (hasText(raw, "product_name")) fieldSources.name = base.source;
  if (hasText(raw, "brands")) fieldSources.brand = base.source;
  if (base.product.imageUrl) fieldSources.image = base.source;
  if (hasIngredients(raw)) fieldSources.ingredients = base.source;
  if (hasNutrition(raw)) fieldSources.nutrition = base.source;
  if (Array.isArray(raw["allergens_tags"]) && (raw["allergens_tags"] as unknown[]).length > 0) {
    fieldSources.allergens = base.source;
  }

  const sourcesUsed = [base.source];
  const needsMore = !hasIngredients(raw) || !hasNutrition(raw);

  if (needsMore) {
    for (const run of fallbacks) {
      if (hasIngredients(raw) && hasNutrition(raw)) break;
      try {
        const fragment = await run();
        if (!fragment) continue;
        const before = JSON.stringify(fieldSources);
        merge(base, fragment, fieldSources);
        if (JSON.stringify(fieldSources) !== before) sourcesUsed.push(fragment.source);
      } catch (error) {
        console.error("[nura] fallback source failed", error);
      }
    }
  }

  // The merged text may add ingredients, so refresh what the mapped product carries.
  const mergedIngredients = raw["ingredients_text"];
  const product = {
    ...base.product,
    ...(typeof mergedIngredients === "string" && mergedIngredients.trim()
      ? { ingredientsText: mergedIngredients }
      : {}),
  };

  return { ...base, product, fieldSources, sourcesUsed: [...new Set(sourcesUsed)] };
}
