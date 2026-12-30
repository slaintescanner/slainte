// Prices only, with no pictures, so server code can read them too.

/** Open pricing stops for the yearly membership, in euro. */
export const YEARLY_PRICE_STOPS = [9, 12, 15, 20, 30] as const;

/** Index of the preselected stop. */
export const DEFAULT_PRICE_INDEX = 1;

/** One off lifetime launch membership, in euro. */
export const LIFETIME_PRICE = 39;

/** The payment price behind the lifetime offer. Change it here and the page, the checkout and its checks follow. */
export const LIFETIME_PRICE_ID = "slainte_lifetime_39";

/** Every price the checkout will open. Anything else is refused on the server. */
export function isKnownPrice(priceId: string): boolean {
  return priceId === LIFETIME_PRICE_ID || YEARLY_PRICE_STOPS.some((stop) => priceId === `slainte_plus_yearly_${stop}`);
}
