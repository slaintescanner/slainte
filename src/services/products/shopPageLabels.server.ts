import { shopPageKey } from "./shopPage";

/** A label kept for a shop product page, read off a shopper's screenshots of that page. */
export type KeptShopLabel = {
  name: string;
  brand: string | null;
  ingredients: string | null;
  nutriments: Record<string, number>;
};

/**
 * The label kept for this shop page, or null. Only the label is kept, never a score: the page is
 * scored again from it each time by the shared scorer, so it always matches the site.
 */
export async function keptShopLabel(url: string): Promise<KeptShopLabel | null> {
  const page = shopPageKey(url);
  if (!page) return null;
  const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
  const { data, error } = await supabaseAdmin
    .from("shop_page_labels")
    .select("name, brand, ingredients_text, nutriments")
    .eq("shop", page.shop)
    .eq("page_key", page.key)
    .maybeSingle();
  if (error || !data) return null;
  const nutriments: Record<string, number> = {};
  if (data.nutriments && typeof data.nutriments === "object" && !Array.isArray(data.nutriments)) {
    for (const [key, value] of Object.entries(data.nutriments)) {
      if (typeof value === "number" && Number.isFinite(value) && value >= 0) nutriments[key] = value;
    }
  }
  return { name: data.name, brand: data.brand, ingredients: data.ingredients_text, nutriments };
}

/**
 * Keeps a label for a shop product page so the next shopper sees its score at once. Callers keep
 * only a label whose screenshots named the product the page names. A page with no product number
 * of its own is not kept. The first label kept for a page stays: every shopper is scored from it, so
 * only the owner (`replace`) can put a newer one in its place.
 */
export async function keepShopLabel(url: string, label: KeptShopLabel, userId: string | null, replace = false): Promise<boolean> {
  const page = shopPageKey(url);
  if (!page) return false;
  const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
  const { error } = await supabaseAdmin.from("shop_page_labels").upsert(
    {
      shop: page.shop,
      page_key: page.key,
      url: (url.split(/[?#]/)[0] ?? "").slice(0, 500),
      name: label.name.slice(0, 400),
      brand: label.brand ? label.brand.slice(0, 200) : null,
      ingredients_text: label.ingredients,
      nutriments: label.nutriments,
      submitted_by: userId,
    },
    { onConflict: "shop,page_key", ignoreDuplicates: !replace },
  );
  return !error;
}
