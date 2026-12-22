/**
 * Products Sláinte has read off a shop's own website, searched by name for the agent's shopping
 * lists. Each one carries its page in that shop, and is scored by the same code as a scanned
 * label, so a list never states a score the product page would not.
 */
import type { SupabaseClient } from "@supabase/supabase-js";

import type { Database } from "@/integrations/supabase/types";

/** Shops whose product pages Sláinte holds, so a list can be filled there. */
export const LIST_SHOPS = { supervalu: { name: "SuperValu", host: "shop.supervalu.ie" } } as const;
export type ListShop = keyof typeof LIST_SHOPS;

export function asListShop(value: string | null | undefined): ListShop | null {
  return value === "supervalu" ? value : null;
}

export type ShopPick = {
  name: string;
  brand: string | null;
  score: number;
  kind: string;
  imageUrl: string | null;
  url: string;
};

const STOP = new Set(["with", "and", "the", "for", "pack", "from"]);

/** The words of a search worth matching: three letters or more, no filler. */
export function searchTerms(query: string): string[] {
  const clean = query.toLowerCase().replace(/[%_,"().\\]/g, " ");
  return [...new Set(clean.split(/\s+/).filter((w) => w.length >= 3 && !STOP.has(w)))].slice(0, 5);
}

export async function searchShopProducts(
  admin: SupabaseClient<Database>,
  shop: ListShop,
  query: string,
  limit = 6,
): Promise<ShopPick[]> {
  const words = searchTerms(query);
  if (words.length === 0) return [];
  const find = (list: string[]) => {
    let q = admin
      .from("staged_products")
      .select("id, brand, product_name, category, ingredients_text, nutriments, image_url, source_url")
      .eq("reviewed", true)
      .ilike("source_url", `%${LIST_SHOPS[shop].host}%`);
    for (const w of list) q = q.or(`product_name.ilike.%${w}%,brand.ilike.%${w}%`);
    return q.order("product_name").order("id").limit(40);
  };
  let { data, error } = await find(words);
  // Every word together found nothing: the two most telling words usually still name it.
  if (!error && (data ?? []).length === 0 && words.length > 2) {
    ({ data, error } = await find([...words].sort((a, b) => b.length - a.length).slice(0, 2)));
  }
  if (error) throw error;
  const { mapOffProduct } = await import("@/services/products/openFoodFactsAdapter");
  const { toPhoneProduct } = await import("@/services/products/phoneProduct.server");
  const { isPetFood } = await import("@/services/products/petFood");
  const { shopTitle } = await import("@/services/products/shopTitle");
  const picks: ShopPick[] = [];
  for (const row of data ?? []) {
    if (!row.source_url || /household/i.test(row.category ?? "")) continue;
    const product = mapOffProduct(`staged-${row.id}`, {
      code: `staged-${row.id}`,
      product_name: row.product_name,
      brands: row.brand,
      categories: row.category,
      ingredients_text: row.ingredients_text,
      nutriments: row.nutriments,
      image_front_url: row.image_url,
      countries_tags: ["en:ireland"],
    } as never);
    if (!product || isPetFood(product)) continue;
    const phone = toPhoneProduct(product);
    if (phone.score === null || phone.score === undefined) continue;
    picks.push({
      name: shopTitle(row.product_name, row.brand) || row.product_name,
      brand: row.brand || null,
      score: phone.score,
      kind: phone.kind,
      imageUrl: row.image_url?.startsWith("https://") ? row.image_url : null,
      url: row.source_url,
    });
  }
  return picks.sort((a, b) => b.score - a.score).slice(0, limit);
}
