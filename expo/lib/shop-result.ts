import type { ScoreShopPageOutput } from "@/lib/api.gen";
import type { Band } from "@/lib/bands";

/** What Sláinte knows about the product page open in a shop. */
export type ShopResult = {
  /** Null when the score comes from the label the shop page states, not a catalogue product. */
  barcode: string | null;
  fromPage: boolean;
  score: number;
  band: Band | null;
  name: string;
  brand: string | null;
  imageUrl: string | null;
  headline: string | null;
  summary: string | null;
  swap: ScoreShopPageOutput["swap"];
  /** True when the swap is the shop's own brand or Sláinte has scored it on the shop's site. */
  swapInShop: boolean;
  /** Where to find the swap in this shop: its page there, or the shop's own search for it. */
  swapUrl: string | null;
};

// The shop browser hands the open page's result to the sheet behind its bubble.
let current: ShopResult | null = null;

export function setShopResult(result: ShopResult | null) {
  current = result;
}

export function shopResult(): ShopResult | null {
  return current;
}

// The sheet asks the shop browser behind it to go to another page of the shop.
let visit: string | null = null;

export function requestShopVisit(url: string) {
  visit = url;
}

export function takeShopVisit(): string | null {
  const url = visit;
  visit = null;
  return url;
}
