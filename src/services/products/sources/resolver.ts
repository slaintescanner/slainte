/**
 * Source resolver. The open food database stays the first stop; when the record
 * it returns is missing an ingredient list or a nutrition panel, Sláinte keeps
 * looking in USDA FoodData Central and the NIH supplement label database and
 * merges the missing pieces in field by field. Every field group records where
 * it came from, so a merged record stays auditable.
 */

import { lookupProductRaw, mapOffProduct, type OffProduct, type RawLookup } from "../openFoodFactsAdapter";
import { lookupUsda, type SourceFragment } from "./usdaFoodData";
import { lookupDsld } from "./dsld";
import { lookupIrishCatalogue } from "./irishSource";
import { lookupVerifiedCatalogue } from "./verifiedCatalogue";

import { searchOpenFoodFacts } from "./offSearch";
import { identifyIrish } from "../irish/irishCatalogue";

export type FieldGroup = "name" | "brand" | "image" | "ingredients" | "nutrition" | "allergens" | "serving";
export type FieldSources = Partial<Record<FieldGroup, string>>;

export interface ResolvedLookup extends RawLookup {
  fieldSources: FieldSources;
  sourcesUsed: string[];
  /** Worked out by Sláinte from the barcode range and the pack name. */
  retailer?: string;
  irish?: boolean;
}

/**
 * Fills the brand and retailer Sláinte can work out itself. Never overwrites a
 * brand a real source supplied, and always records itself as the source.
 */
function applyIrishIdentity(input: ResolvedLookup): ResolvedLookup {
  const lookup = withMappedFields(input);
  const raw = lookup.raw as Record<string, unknown>;
  const identity = identifyIrish({
    barcode: lookup.product.barcode,
    name: typeof raw["product_name"] === "string" ? (raw["product_name"] as string) : lookup.product.name,
    brand: hasText(raw, "brands") ? (raw["brands"] as string) : null,
    countries: Array.isArray(raw["countries_tags"]) ? (raw["countries_tags"] as string[]) : [],
  });

  const retailer = (typeof raw["nura_retailer"] === "string" ? (raw["nura_retailer"] as string) : undefined) ?? identity.retailer;
  const product = { ...lookup.product };

  if (identity.brand && !product.brand) {
    product.brand = identity.brand;
    raw["brands"] = identity.brand;
    lookup.fieldSources.brand = "nura_irish";
  }

  return {
    ...lookup,
    product,
    ...(retailer ? { retailer } : {}),
    ...(identity.irish ? { irish: true } : {}),
  };
}

/**
 * Re-reads nutrition, category and additives from the merged raw record, so
 * figures supplied by a gap-filling source (or the Irish catalogue alone)
 * reach the product that gets scored and cached.
 */
function withMappedFields(lookup: ResolvedLookup): ResolvedLookup {
  const mapped = mapOffProduct(lookup.product.barcode, lookup.raw as OffProduct);
  if (!mapped) return lookup;
  return {
    ...lookup,
    product: {
      ...lookup.product,
      nutriments: mapped.nutriments,
      additives: lookup.product.additives.length ? lookup.product.additives : mapped.additives,
      ...(mapped.category ? { category: mapped.category } : {}),
      ...(lookup.product.novaGroup === undefined && mapped.novaGroup !== undefined ? { novaGroup: mapped.novaGroup } : {}),
    },
  };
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

/** How long one external source may hold a scan before it is skipped. */
const SOURCE_TIMEOUT_MS = 4_000;
/** The open product databases walk several hosts, so they get a little longer. */
const OPEN_DATABASE_TIMEOUT_MS = 6_000;

/**
 * Runs a source against the clock. A source that does not answer in time is
 * skipped — a slow source must never hold up the scan, and a failed one is
 * logged and treated as a miss.
 */
async function attempt<T>(
  label: string,
  limitMs: number,
  work: () => Promise<T>,
): Promise<T | null> {
  let timer: ReturnType<typeof setTimeout> | undefined;
  const clock = new Promise<null>((resolve) => {
    timer = setTimeout(() => resolve(null), limitMs);
  });
  try {
    return await Promise.race([work(), clock]);
  } catch (error) {
    console.error(`[nura] ${label} failed`, error);
    return null;
  } finally {
    if (timer) clearTimeout(timer);
  }
}

/**
 * Looks a barcode up across every source Sláinte knows. Sláinte's own catalogues
 * and the open databases are read at the same time, each against the clock, so
 * the scan waits for the fastest complete answer rather than for every source.
 * Returns null only when no source carries the product at all.
 */
export async function resolveProduct(barcode: string): Promise<ResolvedLookup | null> {
  const [irishFragment, base] = await Promise.all([
    attempt("Irish catalogue lookup", SOURCE_TIMEOUT_MS, () => lookupIrishCatalogue(barcode)),
    attempt("open database lookup", OPEN_DATABASE_TIMEOUT_MS, () => lookupProductRaw(barcode)),
  ]);
  const verifiedFragment = lookupVerifiedCatalogue(barcode);

  if (!base) {
    if (irishFragment) return applyIrishIdentity(fragmentToLookup(barcode, irishFragment));
    if (verifiedFragment) return applyIrishIdentity(fragmentToLookup(barcode, verifiedFragment));

    // Nothing carries the barcode yet: try the long-tail sources together.
    const fragments = await Promise.all([
      attempt("USDA lookup", SOURCE_TIMEOUT_MS, () => lookupUsda(barcode)),
      attempt("NIH supplement lookup", SOURCE_TIMEOUT_MS, () => lookupDsld(barcode)),
    ]);
    for (const fragment of fragments) {
      if (fragment) return applyIrishIdentity(fragmentToLookup(barcode, fragment));
    }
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
  // The Irish catalogue is read off the pack here, so it wins over a thin record.
  if (irishFragment) {
    const irishRaw = irishFragment.raw;
    if (irishFragment.provides.includes("name") && hasText(irishRaw, "product_name")) {
      raw["product_name"] = irishRaw["product_name"];
      fieldSources.name = irishFragment.source;
    }
    if (irishFragment.provides.includes("brand") && hasText(irishRaw, "brands")) {
      raw["brands"] = irishRaw["brands"];
      fieldSources.brand = irishFragment.source;
    }
    raw["nura_retailer"] = irishRaw["nura_retailer"];
    sourcesUsed.push(irishFragment.source);
  }

  const needsMore = !hasIngredients(raw) || !hasNutrition(raw);

  if (needsMore) {
    // The gap-filling sources run together; the merge keeps the original
    // preference order no matter which answers first.
    const fragments = await Promise.all([
      attempt("USDA lookup", SOURCE_TIMEOUT_MS, () => lookupUsda(barcode)),
      attempt("NIH supplement lookup", SOURCE_TIMEOUT_MS, () => lookupDsld(barcode)),
      attempt("open database search", SOURCE_TIMEOUT_MS, () =>
        searchOpenFoodFacts({
          barcode,
          terms: `${hasText(raw, "brands") ? (raw["brands"] as string) : ""} ${
            hasText(raw, "product_name") ? (raw["product_name"] as string) : ""
          }`,
        }),
      ),
    ]);

    for (const fragment of fragments) {
      if (!fragment) continue;
      if (hasIngredients(raw) && hasNutrition(raw)) break;
      const before = JSON.stringify(fieldSources);
      merge(base, fragment, fieldSources);
      if (JSON.stringify(fieldSources) !== before) sourcesUsed.push(fragment.source);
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

  const mergedText = raw["ingredients_text"];
  const finalProduct = {
    ...product,
    ...(hasText(raw, "product_name") ? { name: raw["product_name"] as string } : {}),
    ...(hasText(raw, "brands") ? { brand: (raw["brands"] as string).split(",")[0]?.trim() } : {}),
    ...(typeof mergedText === "string" && mergedText.trim() ? { ingredientsText: mergedText } : {}),
  };

  return applyIrishIdentity({
    ...base,
    product: finalProduct,
    fieldSources,
    sourcesUsed: [...new Set(sourcesUsed)],
  });
}
