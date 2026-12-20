/**
 * Last automatic resort: when no source carries the barcode, search the open
 * food database for Irish records by brand and product words. Only a single
 * confident match counts, so Sláinte never shows a guess as a scan result.
 */

import type { SourceFragment } from "./usdaFoodData";

const SOURCE = "off_search";
const USER_AGENT = "Sláinte/1.0 (nurascan.lovable.app)";

interface SearchProduct {
  code?: string;
  product_name?: string;
  product_name_en?: string;
  brands?: string;
  ingredients_text?: string;
  ingredients_text_en?: string;
  nutriments?: Record<string, number>;
  serving_size?: string;
  countries_tags?: string[];
}

function normalise(value: string): string {
  return value.toLowerCase().replace(/[^a-z0-9 ]/g, " ").replace(/\s+/g, " ").trim();
}

/** Word overlap between the terms we searched for and the record we got back. */
function overlap(query: string, candidate: string): number {
  const wanted = new Set(normalise(query).split(" ").filter((word) => word.length > 2));
  if (wanted.size === 0) return 0;
  const got = new Set(normalise(candidate).split(" "));
  let hits = 0;
  for (const word of wanted) if (got.has(word)) hits += 1;
  return hits / wanted.size;
}

export async function searchOpenFoodFacts(input: {
  barcode: string;
  terms: string;
}): Promise<SourceFragment | null> {
  const terms = input.terms.trim();
  if (terms.length < 4) return null;

  const url = new URL("https://world.openfoodfacts.org/cgi/search.pl");
  url.searchParams.set("search_terms", terms);
  url.searchParams.set("search_simple", "1");
  url.searchParams.set("action", "process");
  url.searchParams.set("json", "1");
  url.searchParams.set("page_size", "10");
  url.searchParams.set("lc", "en");
  url.searchParams.set("cc", "ie");
  url.searchParams.set("tagtype_0", "countries");
  url.searchParams.set("tag_contains_0", "contains");
  url.searchParams.set("tag_0", "ireland");
  url.searchParams.set(
    "fields",
    "code,product_name,product_name_en,brands,ingredients_text,ingredients_text_en,nutriments,serving_size,countries_tags",
  );

  const response = await fetch(url, { headers: { "User-Agent": USER_AGENT } });
  if (!response.ok) return null;

  const payload = (await response.json()) as { products?: SearchProduct[] };
  const candidates = payload.products ?? [];

  const scored = candidates
    .map((product) => {
      const name = product.product_name_en || product.product_name || "";
      const label = `${product.brands ?? ""} ${name}`;
      return { product, name, score: overlap(terms, label) };
    })
    .filter((entry) => entry.name.trim().length > 1 && entry.score >= 0.6)
    .sort((a, b) => b.score - a.score);

  const best = scored[0];
  if (!best) return null;
  // Two equally plausible records means we cannot be sure which pack was scanned.
  if (scored[1] && scored[1].score === best.score) return null;

  const product = best.product;
  const ingredients = product.ingredients_text_en || product.ingredients_text || undefined;
  const nutriments = product.nutriments ?? {};

  const provides: SourceFragment["provides"] = ["name"];
  if (product.brands) provides.push("brand");
  if (ingredients && ingredients.trim().length > 2) provides.push("ingredients");
  if (Object.keys(nutriments).length > 0) provides.push("nutrition");
  if (product.serving_size) provides.push("serving");

  return {
    raw: {
      code: input.barcode,
      product_name: best.name,
      brands: product.brands ?? undefined,
      ingredients_text: ingredients,
      nutriments,
      serving_size: product.serving_size ?? undefined,
      countries_tags: product.countries_tags ?? ["en:ireland"],
    },
    source: SOURCE,
    sourceName: "Open Food Facts search",
    url: `https://world.openfoodfacts.org/product/${product.code ?? input.barcode}`,
    provides,
  };
}

/**
 * Irish records whose brand or name carry the given words, for a caller that judges the names
 * itself. Open Food Facts limits how often it may be searched, so a refusal is an empty list.
 */
export async function searchOpenFoodFactsNames(terms: string, timeoutMs = 5000): Promise<{ code: string; name: string; brand: string }[]> {
  if (terms.trim().length < 4) return [];
  const url = new URL("https://world.openfoodfacts.org/cgi/search.pl");
  url.searchParams.set("search_terms", terms.trim());
  url.searchParams.set("search_simple", "1");
  url.searchParams.set("action", "process");
  url.searchParams.set("json", "1");
  url.searchParams.set("page_size", "20");
  url.searchParams.set("lc", "en");
  url.searchParams.set("cc", "ie");
  url.searchParams.set("tagtype_0", "countries");
  url.searchParams.set("tag_contains_0", "contains");
  url.searchParams.set("tag_0", "ireland");
  url.searchParams.set("fields", "code,product_name,product_name_en,brands");
  const response = await fetch(url, { headers: { "User-Agent": USER_AGENT }, signal: AbortSignal.timeout(timeoutMs) });
  if (!response.ok) return [];
  const payload = (await response.json()) as { products?: SearchProduct[] };
  return (payload.products ?? []).map((p) => ({
    code: String(p.code ?? ""),
    name: p.product_name_en || p.product_name || "",
    brand: p.brands ?? "",
  }));
}
