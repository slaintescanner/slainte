import type { Href } from "expo-router";

import type { ScoreShopPageOutput } from "@/lib/api.gen";
import type { Band } from "@/lib/bands";

/** What Sláinte knows about the product page open in a shop. */
export type ShopResult = {
  /** Null when the score comes from the label the shop page states, not a catalogue product. */
  barcode: string | null;
  fromPage: boolean;
  /** True when the product was found by the page's name: the page lists no label of its own. */
  byName: boolean;
  /** True when the label was read off the product photos on the page. */
  fromImages: boolean;
  /** True when the label was found by searching the web for the product's name. */
  fromOnline?: boolean;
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

// The sheet can be open while a lookup is still running: it hears of a score the moment it lands.
const listeners = new Set<() => void>();
const tell = () => listeners.forEach((heard) => heard());

export function onShopChange(heard: () => void): () => void {
  listeners.add(heard);
  return () => {
    listeners.delete(heard);
  };
}

export function setShopResult(result: ShopResult | null) {
  current = result;
  tell();
}

// True while the open page's label is being searched for on the web.
let finding = false;

export function setShopFinding(next: boolean) {
  if (finding === next) return;
  finding = next;
  tell();
}

export function shopFinding(): boolean {
  return finding;
}

export function shopResult(): ShopResult | null {
  return current;
}

/** A product page Sláinte could not score: the name it gives and catalogue products named much like it. */
export type ShopMiss = { name: string; near: NonNullable<ScoreShopPageOutput["near"]> };
let miss: ShopMiss | null = null;

export function setShopMiss(next: ShopMiss | null) {
  miss = next;
}

export function shopMiss(): ShopMiss | null {
  return miss;
}

/** A shop's product name as a catalogue search: no pack size, no shop name after it. */
export function searchTerm(name: string): string {
  return name
    .replace(/\s+[|:-]\s+.*$/, "")
    .replace(/\([^)]*\)/g, " ")
    .replace(/\b\d+(?:[.,]\d+)?\s*(?:kg|g|ml|cl|l|pack|pk|piece|pieces|bags)?\b/gi, " ")
    .replace(/\s+/g, " ")
    .trim()
    .slice(0, 80);
}

/** A shop's name for the sheet heading: shops that shout in capitals are set in ordinary case. */
export function sheetTitle(name: string): string {
  const term = searchTerm(name);
  if (term !== term.toUpperCase()) return term;
  return term.toLowerCase().replace(/(^|[\s&-])([a-z])/g, (_, gap: string, letter: string) => gap + letter.toUpperCase());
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

/** Where the sheet wants the app to go next, and whether to step back to a screen already open. */
export type ShopGo = { href: Href; back: boolean };

// The sheet never opens another screen itself: a screen opened from inside a sheet closed the
// app on iPhone. It closes, and the shop browser behind it opens the screen once the sheet is gone.
let go: ShopGo | null = null;

export function requestShopGo(href: Href, back = false) {
  go = { href, back };
}

export function takeShopGo(): ShopGo | null {
  const next = go;
  go = null;
  return next;
}
