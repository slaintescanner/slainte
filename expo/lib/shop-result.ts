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
};

// The shop browser hands the open page's result to the sheet behind its bubble.
let current: ShopResult | null = null;

export function setShopResult(result: ShopResult | null) {
  current = result;
}

export function shopResult(): ShopResult | null {
  return current;
}
