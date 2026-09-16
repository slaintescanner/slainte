/** Strips click-through tracking (?srsltid, utm_*) off a source link. */
function cleanUrl(url: string): string {
  try {
    const parsed = new URL(url);
    for (const param of [...parsed.searchParams.keys()]) {
      if (param === "srsltid" || param === "gclid" || param.startsWith("utm_")) parsed.searchParams.delete(param);
    }
    return parsed.toString();
  } catch {
    return url;
  }
}

/**
 * Barcode-first web lookup, for barcodes no database carries. The barcode
 * itself is searched on the open web through Firecrawl, candidate pages are
 * scraped, and the ingredient list is read straight off the page text — no AI,
 * so it works while the AI service has no credits. Nothing is invented: a page
 * either prints a genuine ingredient list or the lookup comes back empty.
 */

const GATEWAY = "https://connector-gateway.lovable.dev/firecrawl/v2";
const DIRECT = "https://api.firecrawl.dev/v2";

export interface BarcodeFinding {
  productName: string;
  brand?: string | undefined;
  ingredientsText: string;
  imageUrl?: string | undefined;
  sourceUrl: string;
  sourceTitle?: string | undefined;
}

function firecrawlRequest(path: string): { url: string; headers: Record<string, string> } | null {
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

async function call<T>(path: string, body: unknown, attempt = 0): Promise<T | null> {
  const request = firecrawlRequest(path);
  if (!request) return null;
  const response = await fetch(request.url, {
    method: "POST",
    headers: request.headers,
    body: JSON.stringify(body),
    signal: AbortSignal.timeout(8_000),
  });
  if (!response.ok) {
    // Only rate limits and server faults are worth a single retry.
    if ((response.status === 429 || response.status >= 500) && attempt < 1) {
      const retryAfter = Number(response.headers.get("retry-after"));
      const wait = Number.isFinite(retryAfter) ? retryAfter * 1000 : 2000;
      await new Promise((resolve) => setTimeout(resolve, Math.min(wait, 2000)));
      return call<T>(path, body, attempt + 1);
    }
    const text = await response.text();
    console.error("[slainte] barcode search failed", path, response.status, text.slice(0, 300));
    return null;
  }
  return (await response.json()) as T;
}

export function barcodeLookupAvailable(): boolean {
  return firecrawlRequest("/search") !== null;
}

interface SearchHit {
  url?: string;
  title?: string;
  description?: string;
  markdown?: string;
}

interface SearchResponse {
  data?: SearchHit[] | { web?: SearchHit[] };
  web?: SearchHit[];
}

interface ScrapeResponse {
  data?: { markdown?: string };
  markdown?: string;
}

function searchHits(payload: SearchResponse): SearchHit[] {
  if (Array.isArray(payload.data)) return payload.data;
  if (payload.data && Array.isArray(payload.data.web)) return payload.data.web;
  return payload.web ?? [];
}

/** Words that close an ingredients section on a product page. */
const SECTION_END =
  /\n#{1,4}\s|\n\*\*(nutrition|allerg|storage|directions|usage|warning|safety|recycling|manufacturer|origin|net|pack|delivery|returns|reviews|you may also|related|dietary|preparation|claims)\b/i;

function cleanList(raw: string): string {
  return raw
    .replace(/\[([^\]]*)\]\([^)]*\)/g, "$1") // markdown links keep their text
    .replace(/\*\*([^*]*)\*\*/g, "$1") // allergen bolding
    .replace(/(^|\s)[*_]+|[*_]+(?=\s|$)/g, "$1")
    .replace(/\s+/g, " ")
    .trim()
    .replace(/^:?\s*/, "")
    .replace(/[.\s]+$/, "");
}

/**
 * Reads the ingredient list off scraped page text by pattern: an "Ingredients"
 * heading, then the comma-separated run that follows it. Returns undefined when
 * the text does not hold a genuine list — marketing copy and vague fragments
 * stay out.
 */
export function extractIngredients(markdown: string): string | undefined {
  const heading = /\bingredients\b[:\s]*\n?/i;
  const match = heading.exec(markdown);
  if (!match) return undefined;

  let tail = markdown.slice(match.index + match[0].length);
  const end = SECTION_END.exec(tail);
  if (end) tail = tail.slice(0, end.index);

  // Look at each paragraph after the heading; the first one that reads like a
  // genuine list wins. Pages often separate the heading from the list with
  // bold markers or "* * *" rules, so blank and decoration-only paragraphs are
  // skipped.
  for (const paragraph of tail.split(/\n\s*\n/)) {
    const list = cleanList(paragraph);
    if (list.length < 30) continue;
    if (!/[,;]/.test(list)) continue;
    const parts = list
      .split(/[,;]/)
      .map((part) => part.trim())
      .filter(Boolean);
    if (parts.length < 3) continue;
    // A real list is mostly words, not sentences about the company.
    if (/\b(we |our |please|contact|www\.|http)/i.test(list)) return undefined;
    return list;
  }
  return undefined;
}

/** "Astonish Bathroom Cleaner Jasmine & Basil 750ml | Tesco Groceries" → name, without the site. */
function nameFromTitle(title: string): { name: string; brand?: string | undefined } {
  const withoutSite = title.split(/ [|–-] /).map((part) => part.trim())[0] ?? title.trim();
  const words = withoutSite.split(/\s+/).filter(Boolean);
  return { name: words.slice(0, 12).join(" "), brand: words[0] };
}

/**
 * Second attempt for pages Firecrawl search cannot read cleanly: an Apify
 * Google search actor returns more candidate URLs for the barcode. Only runs
 * when the Apify connector is linked.
 */
async function apifyCandidateUrls(barcode: string): Promise<string[]> {
  const apifyKey = process.env["APIFY_API_KEY"];
  const lovableKey = process.env["LOVABLE_API_KEY"];
  if (!apifyKey || !lovableKey) return [];

  const response = await fetch(
    "https://connector-gateway.lovable.dev/apify/acts/apify~google-search-scraper/run-sync-get-dataset-items",
    {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${lovableKey}`,
        "X-Connection-Api-Key": apifyKey,
      },
      body: JSON.stringify({
        queries: `"${barcode}"`,
        maxPagesPerQuery: 1,
        resultsPerPage: 10,
        countryCode: "IE",
        languageCode: "en",
      }),
    },
  );
  if (!response.ok) {
    console.error("[slainte] apify search failed", response.status, (await response.text()).slice(0, 200));
    return [];
  }

  const items = (await response.json()) as Array<{ organicResults?: Array<{ url?: string }> }>;
  const urls: string[] = [];
  for (const item of items) {
    for (const result of item.organicResults ?? []) {
      if (result.url) urls.push(result.url);
    }
  }
  return urls.slice(0, 6);
}

function candidateScore(url: string, title: string, description: string, barcode: string): number {
  const haystack = `${url} ${title} ${description}`.toLowerCase();
  let score = 0;
  if (haystack.includes(barcode)) score += 2;
  if (/ingredient/i.test(haystack)) score += 1;
  if (/tesco|dunnes|supervalu|aldi|lidl|asda|sainsbury|morrisons|iceland|boots|superdrug|amazon|ebay|ocado|waitrose/.test(haystack)) score += 1;
  if (/pinterest|youtube|tiktok|facebook|instagram/.test(haystack)) score -= 3;
  return score;
}

/** The whole web search is capped so a miss is reported quickly, never hung on. */
const WEB_LOOKUP_BUDGET_MS = 10_000;

/**
 * Searches the web for a barcode and returns the product only when a genuine
 * ingredient list is found on a page. Otherwise null — the caller falls back
 * to the photo path. The search stays inside a fixed time budget: whatever has
 * not been read by then is left for a later visit.
 */
export async function findProductByBarcode(barcode: string): Promise<BarcodeFinding | null> {
  const deadline = Date.now() + WEB_LOOKUP_BUDGET_MS;

  const search = await call<SearchResponse>("/search", {
    query: `"${barcode}" product ingredients`,
    limit: 8,
    country: "ie",
    lang: "en",
    scrapeOptions: { formats: ["markdown"], onlyMainContent: true },
  });

  let candidates = searchHits(search ?? {})
    .filter((entry): entry is SearchHit & { url: string } => typeof entry.url === "string" && entry.url.length > 0)
    .map((entry) => ({
      url: entry.url,
      title: entry.title ?? "",
      description: entry.description ?? "",
      markdown: entry.markdown ?? "",
    }))
    .map((entry) => ({ ...entry, score: candidateScore(entry.url, entry.title, entry.description, barcode) }))
    .filter((entry) => entry.score >= 1)
    .sort((a, b) => b.score - a.score)
    .slice(0, 6);

  if (candidates.length === 0 && Date.now() < deadline) {
    const extra = await apifyCandidateUrls(barcode);
    candidates = extra.map((url) => ({ url, title: "", description: "", markdown: "", score: 2 })).slice(0, 4);
  }

  for (const candidate of candidates) {
    if (Date.now() > deadline) break;
    let pageText = candidate.markdown;
    if (pageText.length < 300 && Date.now() < deadline) {
      const scraped = await call<ScrapeResponse>("/scrape", {
        url: candidate.url,
        onlyMainContent: true,
        formats: ["markdown"],
      });
      pageText = (scraped?.data?.markdown ?? scraped?.markdown ?? "").trim() || pageText;
    }
    if (pageText.length < 60) continue;

    const ingredientsText = extractIngredients(pageText);
    if (!ingredientsText) continue;

    const { name, brand } = nameFromTitle(candidate.title || candidate.url);
    if (name.length < 4) continue;

    const imageMatch = /!\[[^\]]*\]\((https?:[^)\s]+)\)/.exec(pageText);

    return {
      productName: name,
      ...(brand ? { brand } : {}),
      ingredientsText,
      ...(imageMatch?.[1] ? { imageUrl: imageMatch[1] } : {}),
      sourceUrl: cleanUrl(candidate.url),
      ...(candidate.title ? { sourceTitle: candidate.title } : {}),
    };
  }

  return null;
}
