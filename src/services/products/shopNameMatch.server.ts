import { isPetFood } from "./petFood";
import { PRODUCT_COLUMNS, rowToProduct, type ProductRow } from "./productRow";
import {
  nameLikeness,
  nameWords,
  pickNamed,
  sameNamedProduct,
  searchWords,
  type NamedProduct,
} from "./shopNameMatch";
import type { Product } from "./types";

type Scored = { product: Product; name: string; barcode: string; score: number };
export type NameMatch = {
  /** The product the page names, when exactly one answer fits. */
  product: Product | null;
  /** Scored catalogue products with nearly the same name, for the shopper to pick from. */
  near: Product[];
  /** True when the catalogue holds this name more than once with scores that disagree. */
  unsettled?: boolean;
};

async function scored(products: Product[]): Promise<Scored[]> {
  const { toPhoneProduct } = await import("./phoneProduct.server");
  const out: Scored[] = [];
  for (const product of products) {
    if (isPetFood(product)) continue;
    const score = toPhoneProduct(product).score;
    if (score !== null) out.push({ product, name: product.name, barcode: product.barcode, score });
  }
  return out;
}

async function fromCatalogue(page: NamedProduct): Promise<NameMatch> {
  const words = searchWords(page, 3);
  if (words.length === 0) return { product: null, near: [] };
  const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
  let query = supabaseAdmin.from("products").select(PRODUCT_COLUMNS);
  for (const word of words) query = query.or(`name.ilike.%${word}%,brand.ilike.%${word}%`);
  const { data, error } = await query.order("barcode").limit(80);
  if (error) throw error;
  const rows = ((data ?? []) as unknown as ProductRow[]).map((row) => rowToProduct(row));
  const same = await scored(rows.filter((p) => sameNamedProduct(page, p)));
  const picked = pickNamed(page.name, same);
  if (picked) return { product: picked.product, near: [] };
  const close = rows
    .map((product) => ({ product, likeness: nameLikeness(page, product) }))
    .filter((c) => c.likeness >= 0.6)
    .sort((x, y) => y.likeness - x.likeness || x.product.barcode.localeCompare(y.product.barcode));
  // The same product in another pack size reads the same in a list: show it once.
  const seen = new Set<string>();
  const near: Product[] = [];
  for (const s of await scored(close.map((c) => c.product))) {
    const key = `${[...nameWords(`${s.product.brand ?? ""} ${s.name}`)].sort().join(" ")}|${s.score}`;
    if (seen.has(key) || near.length >= 4) continue;
    seen.add(key);
    near.push(s.product);
  }
  return { product: null, near, unsettled: same.length > 0 };
}

/** True when the catalogue already holds a product of this name, scored or not settled between several. */
export async function heldInCatalogue(page: NamedProduct): Promise<boolean> {
  const own = await fromCatalogue(page);
  return own.product !== null || own.unsettled === true;
}

async function fromOpenFoodFacts(page: NamedProduct): Promise<Product | null> {
  const { searchOpenFoodFactsNames } = await import("./sources/offSearch");
  const terms = [...new Set([...nameWords(page.brand ?? ""), ...nameWords(page.name)])].join(" ");
  const found = await searchOpenFoodFactsNames(terms);
  const same = found
    .filter((c) => /^(?:\d{8}|\d{13})$/.test(c.code) && sameNamedProduct(page, c))
    .slice(0, 3);
  if (same.length === 0) return null;
  // The barcode goes through the usual lookup, as a scan would, so the product joins the catalogue.
  const { lookupProduct } = await import("./lookup.server");
  const looked = await Promise.all(
    same.map((c) => lookupProduct({ barcode: c.code }).catch(() => null)),
  );
  const products = looked.flatMap((r) => (r?.found ? [r.product] : []));
  return pickNamed(page.name, await scored(products))?.product ?? null;
}

/**
 * The product a shop page names, for a page that prints no label. Sláinte's own catalogue and
 * Open Food Facts are asked at the same time; the catalogue answers first when it knows.
 */
export async function findByName(page: NamedProduct): Promise<NameMatch> {
  const outside = fromOpenFoodFacts(page).catch(() => null);
  const own = await fromCatalogue(page);
  // Products of this name that Sláinte holds and cannot tell apart are not settled by one more.
  if (own.product || own.unsettled) return { product: own.product, near: own.near };
  return { product: await outside, near: own.near };
}
