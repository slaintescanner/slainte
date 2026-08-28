import type { Product } from "./types";

const FIELDS = [
  "code",
  "product_name",
  "product_name_en",
  "generic_name",
  "generic_name_en",
  "abbreviated_product_name",
  "brands",
  "image_front_url",
  "image_url",
  "categories_tags",
  "ingredients_text",
  "additives_tags",
  "nova_group",
  "nutriments",
  "nutriscore_data",
  "labels_tags",
].join(",");

const USER_AGENT = "Nura/0.1 (hello@nurascan.app)";

type OffProduct = Record<string, unknown>;

function num(value: unknown): number | undefined {
  const n = typeof value === "string" ? Number(value) : typeof value === "number" ? value : NaN;
  return Number.isFinite(n) ? n : undefined;
}

function cleanTag(tag: string): string {
  return tag.replace(/^[a-z]{2}:/, "").replace(/-/g, " ");
}

/** Converts an Open Food Facts payload into the normalised Nura product. */
export function mapOffProduct(barcode: string, raw: OffProduct): Product | null {
  const nameKeys = [
    "product_name",
    "product_name_en",
    "abbreviated_product_name",
    "generic_name",
    "generic_name_en",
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
  const image =
    (typeof raw["image_front_url"] === "string" ? raw["image_front_url"] : undefined) ??
    (typeof raw["image_url"] === "string" ? raw["image_url"] : undefined);

  if (!name) {
    // Some records carry a brand and a category but no product name yet.
    const fallbackCategory = categories.length ? cleanTag(categories[categories.length - 1]!) : "";
    name = [brands, fallbackCategory].filter(Boolean).join(" ").trim();
  }
  if (!name) return null;

  return {
    id: barcode,
    barcode,
    name,
    brand: brands || undefined,
    imageUrl: image,
    category: categories.length ? cleanTag(categories[categories.length - 1]!) : undefined,
    ingredientsText:
      typeof raw["ingredients_text"] === "string" && raw["ingredients_text"].trim()
        ? raw["ingredients_text"].trim()
        : undefined,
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

export async function fetchFromOpenFoodFacts(barcode: string): Promise<Product | null> {
  const url = `https://world.openfoodfacts.org/api/v2/product/${encodeURIComponent(
    barcode,
  )}.json?fields=${FIELDS}`;

  const response = await fetch(url, {
    headers: { "User-Agent": USER_AGENT, Accept: "application/json" },
  });

  if (response.status === 404) return null;
  if (!response.ok) throw new Error(`Open Food Facts responded ${response.status}`);

  const body = (await response.json()) as { status?: number; product?: OffProduct };
  if (!body.product || body.status === 0) return null;

  return mapOffProduct(barcode, body.product);
}
