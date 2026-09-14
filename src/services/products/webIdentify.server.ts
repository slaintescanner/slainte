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
  markdown?: string;
}

interface SearchResponse {
  /** Firecrawl v2 returns { data: { web: [...] } }; older shapes return an array. */
  data?: SearchHit[] | { web?: SearchHit[] };
  web?: SearchHit[];
}

/**
 * Reads the printed facts off a page's text. Uses Lovable AI so the page can be
 * any retailer or brand layout; the prompt forbids inventing values.
 */
async function extractFromPageText(pageText: string): Promise<Record<string, unknown> | null> {
  const lovableKey = process.env["LOVABLE_API_KEY"];
  if (!lovableKey) return null;

  const response = await fetch("https://ai.gateway.lovable.dev/v1/responses", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "Lovable-API-Key": lovableKey,
      "X-Lovable-AIG-SDK": "fetch",
    },
    body: JSON.stringify({
      model: "openai/gpt-6-astra",
      stream: true,
      reasoning: { effort: "low", summary: "auto" },
      instructions: EXTRACT_PROMPT,
      input: [{ role: "user", content: [{ type: "input_text", text: pageText.slice(0, 24000) }] }],
      text: {
        format: { type: "json_schema", name: "product_page", strict: true, schema: EXTRACT_SCHEMA },
      },
    }),
  });

  if (!response.ok || !response.body) {
    console.error("[slainte] page extraction failed", response.status, (await response.text()).slice(0, 300));
    return null;
  }

  const reader = response.body.getReader();
  const decoder = new TextDecoder();
  let buffer = "";
  let out = "";
  while (true) {
    const chunk = await reader.read();
    if (chunk.done) break;
    buffer += decoder.decode(chunk.value, { stream: true });
    const lines = buffer.split("\n");
    buffer = lines.pop() ?? "";
    for (const line of lines) {
      if (!line.startsWith("data:")) continue;
      const payload = line.slice(5).trim();
      if (!payload || payload === "[DONE]") continue;
      try {
        const event = JSON.parse(payload) as { type?: string; delta?: string };
        if (event.type === "response.output_text.delta" && typeof event.delta === "string") out += event.delta;
      } catch {
        // partial or non-JSON keepalive line; ignore
      }
    }
  }

  try {
    return JSON.parse(out) as Record<string, unknown>;
  } catch {
    return null;
  }
}

function searchHits(payload: SearchResponse): SearchHit[] {
  if (Array.isArray(payload.data)) return payload.data;
  if (payload.data && Array.isArray(payload.data.web)) return payload.data.web;
  return payload.web ?? [];
}

interface ScrapeResponse {
  data?: { markdown?: string };
  markdown?: string;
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
    limit: 5,
    country: "ie",
    lang: "en",
    scrapeOptions: { formats: ["markdown"], onlyMainContent: true },
  });
  if (!search) return null;

  const results = searchHits(search)
    .map((entry) => ({
      url: text(entry.url),
      title: text(entry.title) ?? "",
      description: text(entry.description) ?? "",
      markdown: text(entry.markdown) ?? "",
    }))
    .filter((entry): entry is { url: string; title: string; description: string; markdown: string } =>
      Boolean(entry.url),
    )
    .map((entry) => ({ ...entry, score: relevance(terms, `${entry.title} ${entry.description} ${entry.url}`) }))
    .sort((a, b) => b.score - a.score)
    .filter((entry) => entry.score >= 0.5)
    .slice(0, 3);

  for (const result of results) {
    let pageText = result.markdown || result.description;
    if (pageText.length < 200) {
      const scraped = await call<ScrapeResponse>("/scrape", {
        url: result.url,
        onlyMainContent: true,
        formats: ["markdown"],
      });
      pageText = text(scraped?.data?.markdown ?? scraped?.markdown) ?? pageText;
    }
    if (pageText.length < 60) continue;

    const json = await extractFromPageText(`Page: ${result.title}\nURL: ${result.url}\n\n${pageText}`);
    if (!json) continue;

    const ingredientsText = text(json["ingredientsText"]);
    const productName = text(json["productName"]);
    // A real ingredient list is a long, comma separated run. Anything shorter is
    // marketing copy ("Thyme, Tea Tree") and must not be saved as ingredients.
    const listParts = (ingredientsText ?? "")
      .split(/[,;]/)
      .map((part) => part.trim())
      .filter(Boolean);
    if (!ingredientsText || ingredientsText.length < 30 || listParts.length < 3) continue;
    // Guard against landing on a listing page for a different product.
    if (productName && relevance(terms, productName) < 0.4) continue;

    const per100 = (json["per100g"] ?? undefined) as WebFinding["per100g"];

    return {
      ...(productName ? { productName } : {}),
      ...(text(json["brand"]) ? { brand: text(json["brand"]) } : {}),
      ingredientsText,
      ...(text(json["imageUrl"])?.startsWith("http") ? { imageUrl: text(json["imageUrl"]) } : {}),
      ...(per100 ? { per100g: per100 } : {}),
      sourceUrl: result.url,
      ...(result.title ? { sourceTitle: result.title } : {}),
    };
  }

  return null;
}
