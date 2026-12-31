// Which shop a Better Swap can be bought in, for the phone's in-app shops. Sláinte has no stock
// lists, so this is label evidence only: a shop's own brands are sold there and nowhere else, and
// a product Sláinte has scored on that shop's own website is sold there. Browser-safe.
import type { ShopId } from "@/services/products/shopPage";

const OWN: Record<ShopId, RegExp> = {
  tesco: /\btescos?\b|\bstockwell\b|\bhearty food co\b|\bms molly'?s\b|\bcreamfields\b|\bgrower'?s harvest\b/i,
  dunnes: /\bdunnes\b|\bsimply better\b/i,
  supervalu: /\bsuper\s?valu\b|\bsignature tastes\b|\bdaily basics\b/i,
  aldi: /\baldi\b|\bspecially selected\b|\blacura\b|\bbramwells\b|\bharvest morn\b|\bbrooklea\b|\bcowbelle\b|\bmamia\b|\beveryday essentials\b|\bballymore\b|\bclonbawn\b|\bardagh\b|\bkilkeely\b|\bhappy farms\b|\bmilfina\b|^the deli$/i,
  boots: /\bboots\b|\bno\s?7\b|\bsoltan\b|\bwellthy\b|\bsoap (?:&|and) glory\b|\bbotanics\b/i,
  amazon: /\bamazon\b|\bsolimo\b/i,
};

/** Own brands of grocers that are not one of the in-app shops. */
const ELSEWHERE = /\blidl\b|\bmilbona\b|\bcampo largo\b|\bfreshona\b|^deluxe$|\bsondey\b|\bgelatelli\b|\bpilos\b|\bmarks?\s*(?:&|and)\s*spencers?\b|\bm\s?&\s?s\b|\bspar\b|\bdespar\b|\bcentra\b|\biceland\b/i;

/** Shops that sell little beyond their own ranges: a brand Sláinte cannot place is left out there. */
const OWN_RANGES_ONLY: ReadonlySet<ShopId> = new Set(["aldi"]);

/** Shelves a pharmacy stocks widely; on any other shelf only its own or confirmed lines count. */
const PHARMACY_ROOTS: ReadonlySet<string> = new Set(["personal_care", "supplements", "protein"]);

export type ShopStock = "own" | "elsewhere" | "unknown";

/** "own": the shop's own brand. "elsewhere": another retailer's own brand, never sold in this shop. */
export function shopStock(shop: ShopId, brand: string | null | undefined): ShopStock {
  const value = (brand ?? "").trim();
  if (!value) return "unknown";
  if (OWN[shop].test(value)) return "own";
  if (ELSEWHERE.test(value)) return "elsewhere";
  for (const other of Object.keys(OWN) as ShopId[]) if (other !== shop && OWN[other].test(value)) return "elsewhere";
  return "unknown";
}

/**
 * Whether a swap may be offered to someone shopping in this shop. `confirmed` is true when
 * Sláinte has scored that product on the shop's own website. `shelfRoot` is the swap shelf's
 * top-level category, such as "dairy".
 */
export function offeredInShop(shop: ShopId, brand: string | null | undefined, confirmed: boolean, shelfRoot: string): boolean {
  const stock = shopStock(shop, brand);
  if (confirmed || stock === "own") return true;
  if (stock === "elsewhere") return false;
  if (OWN_RANGES_ONLY.has(shop)) return false;
  if (shop === "boots") return PHARMACY_ROOTS.has(shelfRoot);
  return true;
}

/** Client-stated barcodes may be scored, but cannot confirm shared retailer stock. */
export function canConfirmShopProduct(linked: string | null, barcode: string): boolean {
  return linked !== null && linked === barcode;
}

/** The relaxed pass runs after eligibility filtering, not before it. */
export async function strictThenRelaxed<T>(search: (strict: boolean) => Promise<T[]>): Promise<T[]> {
  const strict = await search(true);
  return strict.length ? strict : search(false);
}
