import type { z } from "zod/v4";
import type { PhoneProduct, SwapCard } from "@/lib/api-schemas/product";
import { mapOffProduct } from "./openFoodFactsAdapter";
import { isPetFood } from "./petFood";
import { PRODUCT_COLUMNS, rowToProduct, type ProductRow } from "./productRow";
import { shopPageKey } from "./shopPage";
import { readShopPageLabel, shopPageProductName } from "./shopPageLabel";
import type { Product } from "./types";

export type ShopPageInput = {
  url: string;
  name?: string | undefined;
  brand?: string | undefined;
  gtins?: string[] | undefined;
  text?: string | undefined;
};

type Phone = z.input<typeof PhoneProduct>;
export type ShopPageScore = {
  status: "scored" | "unscored" | "not_product";
  /** "catalogue": a product Sláinte already holds. "page": scored from the label the shop page states. */
  basis: "catalogue" | "page" | null;
  barcode: string | null;
  name: string | null;
  brand: string | null;
  imageUrl: string | null;
  score: number | null;
  band: Phone["band"];
  headline: string | null;
  summary: string | null;
  swap: z.input<typeof SwapCard> | null;
};

const NONE = { basis: null, barcode: null, name: null, brand: null, imageUrl: null, score: null, band: null, headline: null, summary: null, swap: null };

/** Retail barcodes a page's product data states, as the catalogue keys them. */
function barcodesFrom(gtins: string[] | undefined): string[] {
  const out = new Set<string>();
  for (const raw of gtins ?? []) {
    const digits = raw.replace(/\D/g, "");
    if (digits.length < 8 || digits.length > 14) continue;
    out.add(digits);
    // A 14 digit GTIN is the 13 digit pack barcode with a leading zero.
    if (digits.length === 14 && digits.startsWith("0")) out.add(digits.slice(1));
  }
  return [...out].slice(0, 6);
}

/**
 * The Sláinte Score for the product page open in a shop, and its best swap. Order: a page already
 * linked to a catalogue product, then the barcode the page states, then the ingredient list and
 * per 100 g table the page shows, scored by the same code as a scanned label. A page that states
 * neither is left unscored: nothing is inferred from the name or the photo.
 */
export async function scoreShopPage(input: ShopPageInput, country: string): Promise<ShopPageScore> {
  if (!shopPageKey(input.url)) return { status: "not_product", ...NONE };
  const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
  const { toPhoneProduct } = await import("./phoneProduct.server");
  const { toSwapCard } = await import("./phoneSwap.server");
  const { findSwaps, findSwapsForProduct } = await import("@/services/recommend/swaps.server");

  const done = async (product: Product, basis: "catalogue" | "page"): Promise<ShopPageScore | null> => {
    if (isPetFood(product)) return null;
    const phone = toPhoneProduct(product);
    if (phone.score === null) return null;
    const result = basis === "catalogue"
      ? await findSwaps(supabaseAdmin, product.barcode, 1, country)
      : await findSwapsForProduct(supabaseAdmin, product, 1, country);
    const top = result.swaps[0];
    return {
      status: "scored",
      basis,
      barcode: basis === "catalogue" ? product.barcode : null,
      // A catalogue product keeps its reviewed title; a page read keeps the name the shop gives it.
      name: basis === "catalogue" ? phone.name : product.name,
      brand: phone.brand,
      imageUrl: phone.imageUrl,
      score: phone.score,
      band: phone.band,
      headline: phone.headline,
      summary: phone.summary,
      swap: top ? toSwapCard(top) : null,
    };
  };

  const { barcodeForShopPage } = await import("./shopPage.server");
  const linked = await barcodeForShopPage(input.url);
  const stated = barcodesFrom(input.gtins);
  const known = [...(linked ? [linked] : []), ...stated];
  if (known.length) {
    const { data, error } = await supabaseAdmin.from("products").select(PRODUCT_COLUMNS).in("barcode", known);
    if (error) throw error;
    const rows = (data ?? []) as unknown as ProductRow[];
    for (const code of known) {
      const row = rows.find((r) => r.barcode === code);
      const scored = row ? await done(rowToProduct(row), "catalogue") : null;
      if (scored) return scored;
    }
  }

  const name = shopPageProductName(input.name ?? "");
  const label = readShopPageLabel(input.text ?? "", name);
  if (label.ingredients && name.length >= 2) {
    const product = mapOffProduct("0000000000000", {
      code: "0000000000000",
      product_name: name,
      brands: (input.brand ?? "").trim().slice(0, 80),
      categories: "",
      ingredients_text: label.ingredients,
      nutriments: label.nutriments,
    } as never);
    const scored = product ? await done(product, "page") : null;
    if (scored) return scored;
  }

  // Last, a barcode the page states that Sláinte has never seen goes to the live sources, as a scan would.
  const fresh = stated.find((c) => c.length === 13 || c.length === 8);
  if (fresh) {
    const { lookupProduct } = await import("./lookup.server");
    const result = await lookupProduct({ barcode: fresh });
    const scored = result.found ? await done(result.product, "catalogue") : null;
    if (scored) return scored;
  }
  return { status: "unscored", ...NONE };
}
