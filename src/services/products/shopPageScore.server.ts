import { sameNamedProduct } from "./shopNameMatch";
import type { z } from "zod/v4";
import type { PhoneProduct, ProductCard, SwapCard } from "@/lib/api-schemas/product";
import { mapOffProduct } from "./openFoodFactsAdapter";
import { isPetFood } from "./petFood";
import { canConfirmShopProduct } from "@/services/recommend/shopStock";
import { PRODUCT_COLUMNS, rowToProduct, type ProductRow } from "./productRow";
import { isOpenWebPage, shopOfUrl, shopPageKey, shopSearchUrl } from "./shopPage";
import { readShopPageLabel, shopPageProductName } from "./shopPageLabel";
import { labelPhotoUrls, type ShopImage } from "./shopImages";
import { singleIngredientFood, withTraceSaturates } from "./shopPlainFood";
import { shopTitle } from "./shopTitle";
import type { Product } from "./types";

export type ShopPageInput = {
  url: string;
  name?: string | undefined;
  brand?: string | undefined;
  gtins?: string[] | undefined;
  text?: string | undefined;
  /** True when the page's own data says it is a product page. */
  product?: boolean | undefined;
  /** Look the product up by the name the page gives it, for a page with no label to read. */
  byName?: boolean | undefined;
  /** The page's product photos, read for a label when its text states none. */
  images?: ShopImage[] | undefined;
  /** A label already read off the shopper's own screenshots of the page. */
  read?: { ingredients: string | null; nutriments: Record<string, number> } | undefined;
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
  /** True when the swap is the shop's own brand or was scored on the shop's own site. */
  swapInShop: boolean | null;
  /** Where to find the swap in this shop: its page there when known, otherwise the shop's search. */
  swapUrl: string | null;
  /** True when the product was found by the page's name, not by a link, a barcode or its label. */
  byName?: boolean;
  /** True when the label was read off the page's product photos. */
  fromImages?: boolean;
  /** Scored catalogue products with nearly the same name, when the name alone did not settle it. */
  near?: z.input<typeof ProductCard>[];
};

const NONE = {
  basis: null,
  barcode: null,
  name: null,
  brand: null,
  imageUrl: null,
  score: null,
  band: null,
  headline: null,
  summary: null,
  swap: null,
  swapInShop: null,
  swapUrl: null,
};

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
 * linked to a catalogue product, then the barcode the page states, then a label kept from a
 * shopper's screenshots of this page, then the ingredient list and
 * per 100 g table the page shows, scored by the same code as a scanned label. A page that states
 * neither is left unscored by this path. Asked with byName, it instead finds the product whose
 * name the page states, in the catalogue and Open Food Facts: an exact name only, never a guess.
 */
export async function scoreShopPage(asked: ShopPageInput, country: string): Promise<ShopPageScore> {
  const shop = shopOfUrl(asked.url);
  // Browse Web: a product page on any other site is scored from what the phone read. Its photo
  // addresses are dropped, so the server never fetches from a site it does not know.
  const elsewhere = !shop && isOpenWebPage(asked.url);
  const { images, ...rest } = asked;
  const input: ShopPageInput = elsewhere || !images ? rest : { ...rest, images };
  const page = shopPageKey(input.url);
  // A product page is one of the shop's known product addresses, or a page of that shop whose
  // own data says it is a product and that came with its text.
  const scorable = elsewhere || !page ? input.product && (input.text || input.byName || input.images || input.read) : true;
  if ((!shop && !elsewhere) || !scorable) return { status: "not_product", ...NONE };
  const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
  const { toPhoneProduct } = await import("./phoneProduct.server");
  const { toSwapCard } = await import("./phoneSwap.server");
  const { findSwaps, findSwapsForProduct } = await import("@/services/recommend/swaps.server");

  const done = async (
    product: Product,
    basis: "catalogue" | "page",
  ): Promise<ShopPageScore | null> => {
    if (isPetFood(product)) return null;
    // A label read off the page is new to Sláinte, so it gets the label-led line like any new scan.
    const phone = toPhoneProduct(basis === "page" ? { ...product, createdAt: new Date().toISOString() } : product);
    if (phone.score === null) return null;
    // A pick is only ever one the open shop sells, and Sláinte knows nothing of what other sites sell.
    const [result] = shop
      ? await Promise.all([
          basis === "catalogue"
            ? findSwaps(supabaseAdmin, product.barcode, 1, country, shop)
            : findSwapsForProduct(supabaseAdmin, product, 3, country, shop),
          basis === "catalogue" && canConfirmShopProduct(linked, product.barcode)
            ? seenInShop(product.barcode)
            : null,
        ])
      : [{ swaps: [] }];
    // A label read off a page can be a product Sláinte also holds under the same name: that is
    // the same product, not a better pick.
    const named = { name: product.name, brand: product.brand };
    const top =
      basis === "catalogue"
        ? result.swaps[0]
        : result.swaps.find((swap) => !sameNamedProduct(named, { name: swap.name, brand: swap.brand }));
    return {
      status: "scored",
      basis,
      barcode: basis === "catalogue" ? product.barcode : null,
      // A catalogue product keeps its reviewed title; a page read gets the shop's name without the sales talk.
      name: basis === "catalogue" ? phone.name : shopTitle(product.name, product.brand),
      brand: phone.brand,
      imageUrl: phone.imageUrl,
      score: phone.score,
      band: phone.band,
      headline: phone.headline,
      summary: phone.summary,
      swap: top ? toSwapCard(top) : null,
      swapInShop: top ? top.inShop === true : null,
      swapUrl: top && shop
        ? (top.shopUrl ??
          shopSearchUrl(shop, [top.brand, toSwapCard(top).name].filter(Boolean).join(" ")))
        : null,
    };
  };

  // Only a server-verified page-to-barcode link confirms shop stock: remember it,
  // so it can be offered as an alternative there. Best effort; only the address is kept.
  const seenInShop = async (barcode: string) => {
    if (!shop) return;
    try {
      const found = await supabaseAdmin
        .from("recommendation_products")
        .select("id")
        .eq("barcode", barcode)
        .maybeSingle();
      if (!found.data) return;
      await supabaseAdmin.from("recommendation_product_retailers").upsert(
        {
          product_id: found.data.id,
          retailer: shop,
          country: "IE",
          irish_available: true,
          online_available: true,
          retailer_url: (input.url.split(/[?#]/)[0] ?? "").slice(0, 500),
          data_source: "shop_page",
        },
        { onConflict: "product_id,retailer" },
      );
    } catch {
      // The score matters more than the note.
    }
  };

  const { barcodeForShopPage } = await import("./shopPage.server");
  const plain = !!page && !input.byName && !input.images && !input.read;
  // The label kept from a shopper's screenshots of this page is fetched alongside the link, so it costs no wait.
  const [linked, kept] = plain
    ? await Promise.all([
        barcodeForShopPage(input.url),
        import("./shopPageLabels.server").then((m) => m.keptShopLabel(input.url)).catch(() => null),
      ])
    : [null, null];
  if (input.byName) {
    const named = shopPageProductName(input.name ?? "");
    if (named.length < 4) return { status: "unscored", ...NONE };
    const { findByName } = await import("./shopNameMatch.server");
    const { toProductCard } = await import("./phoneProduct.server");
    const found = await findByName({ name: named, brand: input.brand });
    const scored = found.product ? await done(found.product, "catalogue") : null;
    if (scored) return { ...scored, byName: true };
    return { status: "unscored", ...NONE, name: named, near: found.near.map(toProductCard) };
  }
  const stated = barcodesFrom(input.gtins);
  const known = [...(linked ? [linked] : []), ...stated];
  if (known.length) {
    const { data, error } = await supabaseAdmin
      .from("products")
      .select(PRODUCT_COLUMNS)
      .in("barcode", known);
    if (error) throw error;
    const rows = (data ?? []) as unknown as ProductRow[];
    for (const code of known) {
      const row = rows.find((r) => r.barcode === code);
      const scored = row ? await done(rowToProduct(row), "catalogue") : null;
      if (scored) return scored;
    }
  }

  if (kept) {
    // Screenshots that named this page's product were read here before: score from that label at once.
    const product = mapOffProduct("0000000000000", {
      code: "0000000000000",
      product_name: kept.name,
      brands: (kept.brand ?? "").trim().slice(0, 80),
      categories: "",
      ingredients_text: kept.ingredients ?? singleIngredientFood(kept.name) ?? "",
      nutriments: withTraceSaturates(kept.nutriments),
    } as never);
    const scored = product ? await done(product, "page") : null;
    if (scored) return scored;
  }

  const name = shopPageProductName(input.name ?? "");
  if (input.images || input.read) {
    // Asked only for a page whose text gave no score: the label printed in its photos, or in the
    // shopper's screenshots of the page.
    if (name.length < 2) return { status: "unscored", ...NONE };
    const { readShopImageLabel } = await import("./shopImageLabel.server");
    const read = input.read ?? (await readShopImageLabel(labelPhotoUrls(input.images ?? [])));
    const listed = read?.ingredients ?? (read && Object.keys(read.nutriments).length ? singleIngredientFood(name) : null);
    if (!read || !listed) return { status: "unscored", ...NONE };
    const product = mapOffProduct("0000000000000", {
      code: "0000000000000",
      product_name: name,
      brands: (input.brand ?? "").trim().slice(0, 80),
      categories: "",
      ingredients_text: listed,
      nutriments: withTraceSaturates(read.nutriments),
    } as never);
    const scored = product ? await done(product, "page") : null;
    return scored ? { ...scored, fromImages: true } : { status: "unscored", ...NONE };
  }
  const label = readShopPageLabel(input.text ?? "", name);
  const hasTable = Object.keys(label.nutriments).length > 0;
  // A fresh single-ingredient food shows its table under no ingredient list: the name is the ingredient.
  const ingredients = label.ingredients ?? (hasTable ? singleIngredientFood(name) : null);
  if (name.length >= 2 && (ingredients || !hasTable)) {
    // With neither a list nor a table, only plain bottled water gets through the scoring gate.
    const product = mapOffProduct("0000000000000", {
      code: "0000000000000",
      product_name: name,
      brands: (input.brand ?? "").trim().slice(0, 80),
      categories: "",
      ingredients_text: ingredients ?? "",
      nutriments: withTraceSaturates(label.nutriments),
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
