/**
 * Web fallback for a barcode no database carries. Given a brand and product
 * name read off the front of the pack, this searches the open web and pulls the
 * ingredient list and nutrition panel off a retailer or brand page. Nothing is
 * invented: if a page does not print a value, it stays out.
 */

const GATEWAY = "https://connector-gateway.lovable.dev/firecrawl/v2";
const DIRECT = "https://api.firecrawl.dev/v2";

export interface WebFinding {
  productName?: string | undefined;
  brand?: string | undefined;
  ingredientsText?: string | undefined;
  imageUrl?: string | undefined;
  per100g?:
    | {
        energyKcal?: number | null;
        fat?: number | null;
        saturatedFat?: number | null;
        carbohydrate?: number | null;
        sugars?: number | null;
        fibre?: number | null;
        protein?: number | null;
        salt?: number | null;
      }
    | undefined;
  sourceUrl: string;
  sourceTitle?: string | undefined;
}

function firecrawlRequest(path: string, body: unknown): { url: string; headers: Record<string, string> } | null {
  const key = process.env["FIRECRAWL_API_KEY"];
  if (!key) return null;

  if (key.startsWith("fc-")) {
    return {
      url: `${DIRECT}${path}`,
      headers: { "Content-Type": "application/json", Authorization: `Bearer ${key}` },
    };
  }

  const lovableKey = process.env["LOVABLE_API_KEY"];
  if (!lovableKey) return null;
  return {
    url: `${GATEWAY}${path}`,
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${lovableKey}`,
      "X-Connection-Api-Key": key,
    },
  };
}

async function call<T>(path: string, body: unknown): Promise<T | null> {
  const request = firecrawlRequest(path, body);
  if (!request) return null;

  const response = await fetch(request.url, {
    method: "POST",
    headers: request.headers,
    body: JSON.stringify(body),
  });

  if (!response.ok) {
    const text = await response.text();
    console.error("[slainte] firecrawl failed", path, response.status, text.slice(0, 300));
    return null;
  }
  return (await response.json()) as T;
}

/** True when a web lookup can even be attempted on this project. */
export function webLookupAvailable(): boolean {
  return firecrawlRequest("/search", {}) !== null;
}

const NUTRIENT_KEYS = [
  "energyKcal",
  "fat",
  "saturatedFat",
  "carbohydrate",
  "sugars",
  "fibre",
  "protein",
  "salt",
] as const;

const EXTRACT_SCHEMA = {
  type: "object",
  additionalProperties: false,
  required: ["productName", "brand", "ingredientsText", "imageUrl", "per100g"],
  properties: {
    productName: { type: ["string", "null"] },
    brand: { type: ["string", "null"] },
    ingredientsText: { type: ["string", "null"] },
    imageUrl: { type: ["string", "null"] },
    per100g: {
      type: ["object", "null"],
      additionalProperties: false,
      required: [...NUTRIENT_KEYS],
      properties: Object.fromEntries(NUTRIENT_KEYS.map((key) => [key, { type: ["number", "null"] }])),
    },
  },
} as const;

const EXTRACT_PROMPT = `Read this product page. Copy the ingredient list verbatim, in order, keeping brackets and percentages.
Nutrition values must come from the per 100 g or per 100 ml column only; if the page prints only a per serving column, leave them null.
Never estimate or calculate a value that is not printed. Use null for anything the page does not state.`;

interface SearchHit {
  url?: string;
  title?: string;
  description?: string;
}

interface SearchResponse {
  /** Firecrawl v2 returns { data: { web: [...] } }; older shapes return an array. */
  data?: SearchHit[] | { web?: SearchHit[] };
  web?: SearchHit[];
}

function searchHits(payload: SearchResponse): SearchHit[] {
  if (Array.isArray(payload.data)) return payload.data;
  if (payload.data && Array.isArray(payload.data.web)) return payload.data.web;
  return payload.web ?? [];
}

interface ScrapeResponse {
  data?: { json?: Record<string, unknown>; metadata?: { title?: string; sourceURL?: string } };
  json?: Record<string, unknown>;
  metadata?: { title?: string; sourceURL?: string };
}

function words(value: string): string[] {
  return value
    .toLowerCase()
    .replace(/[^a-z0-9 ]/g, " ")
    .split(/\s+/)
    .filter((word) => word.length > 2);
}

/** How much of what we read off the pack shows up in a search result. */
function relevance(terms: string, candidate: string): number {
  const wanted = words(terms);
  if (wanted.length === 0) return 0;
  const got = new Set(words(candidate));
  let hits = 0;
  for (const word of wanted) if (got.has(word)) hits += 1;
  return hits / wanted.length;
}

function text(value: unknown): string | undefined {
  return typeof value === "string" && value.trim().length > 1 ? value.trim() : undefined;
}

/**
 * Searches the web for the product read off the pack and returns the first page
 * that actually prints an ingredient list.
 */
export async function findProductOnWeb(input: {
  brand?: string | undefined;
  productName: string;
  sizeText?: string | undefined;
}): Promise<WebFinding | null> {
  const terms = [input.brand, input.productName].filter(Boolean).join(" ").trim();
  if (terms.length < 4) return null;

  const search = await call<SearchResponse>("/search", {
    query: `${terms} ingredients`,
    limit: 6,
    country: "ie",
    lang: "en",
  });
  if (!search) return null;

  const results = searchHits(search)
    .map((entry) => ({
      url: text(entry.url),
      title: text(entry.title) ?? "",
      description: text(entry.description) ?? "",
    }))
    .filter((entry): entry is { url: string; title: string; description: string } => Boolean(entry.url))
    .map((entry) => ({ ...entry, score: relevance(terms, `${entry.title} ${entry.description} ${entry.url}`) }))
    .sort((a, b) => b.score - a.score)
    .filter((entry) => entry.score >= 0.5)
    .slice(0, 3);

  for (const result of results) {
    const scraped = await call<ScrapeResponse>("/scrape", {
      url: result.url,
      onlyMainContent: true,
      formats: [{ type: "json", prompt: EXTRACT_PROMPT, schema: EXTRACT_SCHEMA }],
    });
    if (!scraped) continue;

    const json = (scraped.data?.json ?? scraped.json ?? {}) as Record<string, unknown>;
    const ingredientsText = text(json["ingredientsText"]);
    const productName = text(json["productName"]);
    if (!ingredientsText || ingredientsText.length < 8) continue;
    // Guard against landing on a listing page for a different product.
    if (productName && relevance(terms, productName) < 0.4) continue;

    const per100 = (json["per100g"] ?? undefined) as WebFinding["per100g"];

    return {
      ...(productName ? { productName } : {}),
      ...(text(json["brand"]) ? { brand: text(json["brand"]) } : {}),
      ingredientsText,
      ...(text(json["imageUrl"])?.startsWith("http") ? { imageUrl: text(json["imageUrl"]) } : {}),
      ...(per100 ? { per100g: per100 } : {}),
      sourceUrl: scraped.data?.metadata?.sourceURL ?? scraped.metadata?.sourceURL ?? result.url,
      ...(result.title ? { sourceTitle: result.title } : {}),
    };
  }

  return null;
}
