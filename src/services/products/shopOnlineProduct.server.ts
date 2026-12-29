import { mapOffProduct } from "./openFoodFactsAdapter";
import { isPetFood } from "./petFood";
import { rowToProduct } from "./productRow";
import { onlineProductKey } from "./shopOnlineLabel";
import type { OnlineLabel } from "./shopOnlineLabel.server";
import { withTraceSaturates } from "./shopPlainFood";

/** The source of a catalogue row whose label was found online. Not a protected source: a label photo or a verified pack replaces it. */
export const ONLINE_SOURCE = "online_label";

/**
 * Adds a product whose label was found online to the catalogue, so search, history and later
 * shoppers find it with its score. It has no barcode yet, so it goes under a "label-" key built
 * from its name; nothing is added when the catalogue already holds a product of that name, the row
 * would not score, or the product names no brand (a record with no brand could be anyone's and
 * would never be matched). A label searched for again replaces only a row this path wrote.
 * Returns the key the product is held under, or null when nothing was kept.
 */
export async function keepOnlineProduct(input: { name: string; brand: string; read: OnlineLabel }): Promise<string | null> {
  const brand = input.brand.trim().slice(0, 80);
  const key = brand ? onlineProductKey(input.name, brand) : null;
  if (!key || !input.read.ingredients) return null;
  const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
  const held = await supabaseAdmin.from("products").select("barcode, source").eq("barcode", key).maybeSingle();
  if (held.error) throw new Error(held.error.message);
  if (held.data && (!input.read.fresh || held.data.source !== ONLINE_SOURCE)) return held.data.barcode;

  const product = mapOffProduct(key, {
    code: key,
    product_name: input.name.slice(0, 400),
    brands: brand,
    categories: "",
    ingredients_text: input.read.ingredients,
    nutriments: withTraceSaturates(input.read.nutriments),
  } as never);
  if (!product || isPetFood(product)) return null;
  const now = new Date().toISOString();
  const row = {
    barcode: key,
    name: product.name,
    brand: product.brand ?? brand,
    image_url: null,
    category: product.category ?? null,
    ingredients_text: product.ingredientsText ?? null,
    nutriments: product.nutriments,
    additives: product.additives,
    nova_group: product.novaGroup ?? null,
    source: ONLINE_SOURCE,
    updated_at: now,
  };
  // Only a row that scores when read back is worth holding.
  const { toPhoneProduct } = await import("./phoneProduct.server");
  if (toPhoneProduct(rowToProduct({ ...row, created_at: now })).score === null) return null;
  if (!held.data) {
    // The same product under a real barcode, or under another wording, is already in the catalogue.
    const { heldInCatalogue } = await import("./shopNameMatch.server");
    if (await heldInCatalogue({ name: input.name, brand })) return null;
  }
  const saved = await supabaseAdmin.from("products").upsert(row as never, { onConflict: "barcode" });
  if (saved.error) throw new Error(saved.error.message);
  return key;
}
