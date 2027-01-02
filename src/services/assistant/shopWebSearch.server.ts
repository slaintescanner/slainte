/**
 * Finds a list item's own page on the website of the shop the list is for, by searching the live
 * web with the search held to that shop's address. A page counts only when it is a product page of
 * that shop and the search itself came across it, so an address the model made up, or one on any
 * other shop, is dropped and the item stays a name to look for.
 */
import { GatewayError, streamResponse } from "@lovable.dev/ai-gateway";

import { shopPageKey } from "@/services/products/shopPage";

import { LIST_SHOPS, type ListShop } from "./listShape";
import type { ShopPick } from "./shopCatalogue.server";

/** Items asked for in one search, and searches run side by side. */
const BATCH = 6;
const BATCHES = 4;

const SCHEMA = {
  type: "object",
  additionalProperties: false,
  required: ["items"],
  properties: {
    items: {
      type: "array",
      items: {
        type: "object",
        additionalProperties: false,
        required: ["item", "found", "url", "productName"],
        properties: {
          item: { type: "string" },
          found: { type: "boolean" },
          url: { type: "string" },
          productName: { type: "string" },
        },
      },
    },
  },
} as const;

type Answer = { items: { item: string; found: boolean; url: string; productName: string }[] };

function same(a: string, b: string): boolean {
  const ka = shopPageKey(a);
  const kb = shopPageKey(b);
  return ka !== null && kb !== null && ka.shop === kb.shop && ka.key === kb.key;
}

/** The pages the model named that pass: a product page of this shop, seen by the search. */
export function confirmedPages(
  shop: ListShop,
  answer: Answer,
  seen: readonly string[],
): Map<string, { url: string; name: string }> {
  const pages = new Map<string, { url: string; name: string }>();
  for (const a of answer.items) {
    const url = a.url.trim();
    const name = a.productName.replace(/\s+/g, " ").trim().slice(0, 120);
    if (!a.found || name.length < 2 || !/^https:\/\//i.test(url)) continue;
    if (shopPageKey(url)?.shop !== shop || !seen.some((s) => same(s, url))) continue;
    pages.set(a.item.trim().toLowerCase(), { url: url.split("#")[0] ?? url, name });
  }
  return pages;
}

/** Only search-returned sources and opened pages count, never generated text or queries. */
export function searchSources(item: unknown): string[] {
  if (
    !item ||
    typeof item !== "object" ||
    !("type" in item) ||
    item.type !== "web_search_call" ||
    !("action" in item)
  )
    return [];
  const action = item.action;
  if (!action || typeof action !== "object") return [];
  const urls: string[] = [];
  if ("sources" in action && Array.isArray(action.sources)) {
    for (const source of action.sources) {
      if (source && typeof source === "object" && "url" in source && typeof source.url === "string")
        urls.push(source.url);
    }
  }
  if (
    "type" in action &&
    action.type === "open_page" &&
    "url" in action &&
    typeof action.url === "string"
  )
    urls.push(action.url);
  return urls;
}

async function search(
  shop: ListShop,
  names: string[],
): Promise<Map<string, { url: string; name: string }>> {
  const { name: shopName, host } = LIST_SHOPS[shop];
  const stream = await streamResponse({
    model: "openai/gpt-6-astra",
    instructions: `You find grocery and pharmacy product pages on ${host}, the website of ${shopName} in Ireland, for a shopping list. For each item, search ${host} and pick one ordinary product that is what the item names, preferring a plain, everyday pack. Give the address of that product's own page on ${host}, copied exactly from the search results, and its name as the page gives it. A search page, a category page, a page on any other website or an address you have not seen in the results is not an answer: say found false, with empty strings. Never guess an address. Return every item once, with the item text unchanged. Reply with the JSON only.`,
    input: JSON.stringify({ items: names }),
    tools: [
      { type: "web_search", search_context_size: "low", filters: { allowed_domains: [host] } },
    ],
    include: ["web_search_call.action.sources"],
    reasoning: { effort: "low" },
    text: { format: { type: "json_schema", name: "shop_pages", schema: SCHEMA, strict: true } },
  });
  let said = "";
  let completed = false;
  const seen: string[] = [];
  for await (const event of stream) {
    if (event.type === "response.output_text.delta") said += event.delta;
    else if (event.type === "response.completed") completed = true;
    else if (event.type === "response.output_item.done") {
      seen.push(...searchSources(event.item));
    }
  }
  if (!completed) return new Map();
  return confirmedPages(shop, JSON.parse(said) as Answer, seen);
}

/**
 * A product page in this shop for each name that has one, keyed by the name as given. A search
 * that fails finds nothing: the list is saved all the same, with those items as names.
 */
export async function findShopPages(
  shop: ListShop,
  names: string[],
): Promise<Map<string, ShopPick>> {
  const wanted = [...new Set(names.map((n) => n.trim()).filter((n) => n.length >= 2))].slice(
    0,
    BATCH * BATCHES,
  );
  const groups: string[][] = [];
  for (let i = 0; i < wanted.length; i += BATCH) groups.push(wanted.slice(i, i + BATCH));
  const found = await Promise.all(
    groups.map(async (group) => {
      try {
        return await search(shop, group);
      } catch (error) {
        if (error instanceof GatewayError)
          console.error(
            "[slainte] shop page search failed",
            error.code,
            error.httpStatus,
            error.ids,
          );
        else if (!(error instanceof SyntaxError)) throw error;
        return new Map<string, { url: string; name: string }>();
      }
    }),
  );
  const picks = new Map<string, ShopPick>();
  for (const pages of found) {
    for (const [key, page] of pages)
      picks.set(key, {
        name: page.name,
        brand: null,
        score: null,
        kind: "food",
        imageUrl: null,
        url: page.url,
      });
  }
  return picks;
}
