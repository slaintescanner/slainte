import { cleanIngredients } from "./cleanIngredients";
import type { Product } from "./types";
import { classifyCategory } from "./categories";
import { isPetFood } from "./petFood";

const FIELDS = [
  "code",
  "product_name",
  "product_name_en",
  "generic_name",
  "generic_name_en",
  "abbreviated_product_name",
  "brands",
  "image_front_url",
  "image_front_small_url",
  "image_url",
  "image_small_url",
  "selected_images",
  "images",
  "categories",
  "categories_tags",
  "ingredients_text",
  "ingredients_text_en",
  "ingredients",
  "ingredients_n",
  "additives_tags",
  "allergens_tags",
  "traces_tags",
  "countries",
  "countries_tags",
  "serving_size",
  "serving_quantity",
  "nutriscore_grade",
  "nova_group",
  "nutriments",
  "nutriscore_data",
  "labels_tags",
  "last_modified_t",
].join(",");

// Open Food Facts asks for an identifying agent with a contact route.
const USER_AGENT = "SLÁINTE/1.0 (https://nurascan.lovable.app; contact@nurascan.lovable.app)";


type OffProduct = Record<string, unknown>;

function num(value: unknown): number | undefined {
  const n = typeof value === "string" ? Number(value) : typeof value === "number" ? value : NaN;
  return Number.isFinite(n) ? n : undefined;
}

function cleanTag(tag: string): string {
  return tag.replace(/^[a-z]{2}:/, "").replace(/-/g, " ");
}

function str(value: unknown): string | undefined {
  return typeof value === "string" && value.trim().startsWith("http") ? value.trim() : undefined;
}

/**
 * Picks the real front-of-pack photo for a record. Open Food Facts stores the
 * chosen photo in several places depending on how the record was edited, so we
 * walk them from the largest front image down to any uploaded image, rather
 * than showing a stand-in.
 */
function pickImage(raw: OffProduct): string | undefined {
  const direct =
    str(raw["image_front_url"]) ??
    str(raw["image_url"]) ??
    str(raw["image_front_small_url"]) ??
    str(raw["image_small_url"]);
  if (direct) return direct;

  const selected = raw["selected_images"] as
    | Record<string, Record<string, Record<string, unknown>>>
    | undefined;
  if (selected && typeof selected === "object") {
    for (const key of ["front", "packaging", "ingredients", "nutrition"]) {
      const group = selected[key];
      if (!group) continue;
      for (const size of ["display", "small", "thumb"]) {
        const byLocale = group[size];
        if (!byLocale || typeof byLocale !== "object") continue;
        for (const value of Object.values(byLocale)) {
          const url = str(value);
          if (url) return url;
        }
      }
    }
  }
  return undefined;
}


/** Prefers the English category tag so labels never come back in a local language. */
function englishCategory(tags: string[]): string | undefined {
  const english = tags.filter((tag) => tag.startsWith("en:"));
  const pool = english.length ? english : tags;
  const last = pool[pool.length - 1];
  return last ? cleanTag(last) : undefined;
}

/** First non-empty string field, in preference order. */
function firstText(raw: OffProduct, keys: string[]): string | undefined {
  for (const key of keys) {
    const value = raw[key];
    if (typeof value === "string" && value.trim()) return key.startsWith("ingredients_text") ? cleanIngredients(value) : value.trim();
  }
  return undefined;
}

/** Sláinte's own category label first, so foreign source labels never surface. */
function displayCategory(
  tags: string[],
  name: string,
  extra?: { brand?: string | null; source?: string | null; ingredientsText?: string | null; hasNutrition?: boolean },
): string | undefined {
  const match = classifyCategory({
    categoryTags: tags.map(cleanTag),
    productName: name,
    brand: extra?.brand,
    source: extra?.source,
    ingredientsText: extra?.ingredientsText,
    hasNutrition: extra?.hasNutrition,
  });
  if (match.category !== "unknown") return match.category.replace(/_/g, " ");
  return englishCategory(tags);
}


/** Converts an Open Food Facts payload into the normalised Sláinte product. */
export function mapOffProduct(barcode: string, raw: OffProduct): Product | null {
  const nameKeys = [
    "product_name_en",
    "generic_name_en",
    "product_name",
    "abbreviated_product_name",
    "generic_name",
  ];
  let name = "";
  for (const key of nameKeys) {
    const value = raw[key];
    if (typeof value === "string" && value.trim()) {
      name = value.trim();
      break;
    }
  }

  const nutrimentsRaw = (raw["nutriments"] ?? {}) as Record<string, unknown>;
  const categories = Array.isArray(raw["categories_tags"]) ? (raw["categories_tags"] as string[]) : [];
  const labels = (Array.isArray(raw["labels_tags"]) ? (raw["labels_tags"] as string[]) : []).map(
    cleanTag,
  );
  const additives = (
    Array.isArray(raw["additives_tags"]) ? (raw["additives_tags"] as string[]) : []
  ).map((tag) => cleanTag(tag).toUpperCase());

  const brands = typeof raw["brands"] === "string" ? raw["brands"].split(",")[0]?.trim() : undefined;
  const image = pickImage(raw);

  if (!name) {
    // Some records carry a brand and a category but no product name yet.
    const fallbackCategory = englishCategory(categories) ?? "";
    name = [brands, fallbackCategory].filter(Boolean).join(" ").trim();
  }
  if (!name) return null;

  if (isPetFood({ name, brand: brands, category: typeof raw["categories"] === "string" ? raw["categories"] : undefined, categoryTags: categories })) return null;

  return {
    id: barcode,
    barcode,
    name,
    brand: brands || undefined,
    imageUrl: image,
    category: displayCategory(categories, name, {
      brand: brands ?? null,
      ingredientsText: firstText(raw, ["ingredients_text_en", "ingredients_text"]) ?? null,
      hasNutrition: ["energy-kcal_100g", "sugars_100g", "saturated-fat_100g", "salt_100g", "proteins_100g", "fat_100g"].some(
        (key) => typeof num(nutrimentsRaw[key]) === "number",
      ),
    }),

    ingredientsText: firstText(raw, ["ingredients_text_en", "ingredients_text"]),
    additives,
    novaGroup: num(raw["nova_group"]),
    nutriments: {
      energyKcal100g: num(nutrimentsRaw["energy-kcal_100g"]),
      sugars100g: num(nutrimentsRaw["sugars_100g"]),
      saturatedFat100g: num(nutrimentsRaw["saturated-fat_100g"]),
      salt100g: num(nutrimentsRaw["salt_100g"]),
      fibre100g: num(nutrimentsRaw["fiber_100g"]),
      protein100g: num(nutrimentsRaw["proteins_100g"]),
      fat100g: num(nutrimentsRaw["fat_100g"]),
      carbohydrates100g: num(nutrimentsRaw["carbohydrates_100g"]),
      servingSize:
        typeof raw["serving_size"] === "string" && raw["serving_size"].trim()
          ? raw["serving_size"].trim().slice(0, 60)
          : undefined,
      fruitVegetablePulse100g:
        num(nutrimentsRaw["fruits-vegetables-legumes-estimate-from-ingredients_100g"]) ??
        num(nutrimentsRaw["fruits-vegetables-nuts-estimate-from-ingredients_100g"]),
      labels,
      categoryTags: categories.map(cleanTag),
    },
    organic: labels.some((label) => label.includes("organic") || label.includes("bio")),
    source: "open_food_facts",
  };
}

const SOURCES: Array<{ host: string; source: string; v3: boolean }> = [
  { host: "world.openfoodfacts.org", source: "open_food_facts", v3: true },
  { host: "world.openproductsfacts.org", source: "open_products_facts", v3: false },
  { host: "world.openbeautyfacts.org", source: "open_beauty_facts", v3: false },
];

/** The source record exactly as the open database returned it, plus provenance. */
export interface RawLookup {
  product: Product;
  raw: OffProduct;
  source: string;
  host: string;
  /** The barcode variant that actually resolved. */
  matchedCode: string;
  url: string;
  apiVersion: "v3" | "v2";
}

/** One open database request may take at most this long before it is dropped. */
const REQUEST_TIMEOUT_MS = 4_000;

async function fetchRawFromHost(
  barcode: string,
  host: string,
  source: string,
  version: "v3" | "v2",
): Promise<RawLookup | null> {
  const path =
    version === "v3"
      ? `/api/v3/product/${encodeURIComponent(barcode)}?fields=${FIELDS}&lc=en&cc=ie`
      : `/api/v2/product/${encodeURIComponent(barcode)}.json?fields=${FIELDS}&lc=en&cc=ie`;
  const url = `https://${host}${path}`;

  const response = await fetch(url, {
    headers: { "User-Agent": USER_AGENT, Accept: "application/json" },
    signal: AbortSignal.timeout(REQUEST_TIMEOUT_MS),
  });

  if (response.status === 404) return null;
  if (!response.ok) throw new Error(`${host} responded ${response.status}`);

  const body = (await response.json()) as {
    status?: number | string;
    product?: OffProduct;
  };
  // v2 uses status 0 for a miss, v3 uses the string "failure".
  if (!body.product || body.status === 0 || body.status === "failure") return null;

  const product = mapOffProduct(barcode, body.product);
  if (!product) return null;

  return {
    product: { ...product, source },
    raw: body.product,
    source,
    host,
    matchedCode: barcode,
    url: `https://${host}/product/${encodeURIComponent(barcode)}`,
    apiVersion: version,
  };
}

async function fetchFromHost(
  barcode: string,
  host: string,
  source: string,
): Promise<Product | null> {
  const found = await fetchRawFromHost(barcode, host, source, "v2");
  return found?.product ?? null;
}

/** Barcode variants worth trying: EAN 13 and UPC 12 differ by a leading zero. */
function barcodeVariants(barcode: string): string[] {
  const variants = new Set<string>([barcode]);
  if (barcode.length === 12) variants.add(`0${barcode}`);
  if (barcode.length === 13 && barcode.startsWith("0")) variants.add(barcode.slice(1));
  if (barcode.length === 8) variants.add(barcode.padStart(13, "0"));
  return [...variants];
}

/**
 * Looks a barcode up across the open product databases: food first, then the
 * general products and personal care catalogues, which hold most supplements.
 * The food database is read through API v3, falling back to v2 so an outage or
 * schema change never costs us a lookup that used to work.
 */
export async function lookupProductRaw(barcode: string): Promise<RawLookup | null> {
  let networkError: unknown = null;

  for (const code of barcodeVariants(barcode)) {
    for (const { host, source, v3 } of SOURCES) {
      const versions: Array<"v3" | "v2"> = v3 ? ["v3", "v2"] : ["v2"];
      for (const version of versions) {
        try {
          const found = await fetchRawFromHost(code, host, source, version);
          if (found) {
            return { ...found, product: { ...found.product, id: barcode, barcode } };
          }
          break;
        } catch (error) {
          networkError = error;
        }
      }
    }
  }

  if (networkError) throw networkError;
  return null;
}

export async function lookupProduct(barcode: string): Promise<Product | null> {
  const found = await lookupProductRaw(barcode);
  return found?.product ?? null;
}

/** Kept for callers that only want the food database. */
export async function fetchFromOpenFoodFacts(barcode: string): Promise<Product | null> {
  return fetchFromHost(barcode, "world.openfoodfacts.org", "open_food_facts");
}

