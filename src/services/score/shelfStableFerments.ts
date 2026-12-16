/**
 * Owner-reviewed kombuchas and kefir drinks sold from the ambient shelf with a
 * long shelf life. They keep a low-sugar score but are not credited as chilled,
 * unpasteurised live ferments, so they sit in Good (69 to 72) below the raw
 * ferments. Scoped by barcode: the label alone cannot show how a drink is stored.
 */
export const SHELF_STABLE_FERMENT_SCORES: Record<string, number> = {
  "5391524931570": 71, // Frontier Foods Fresh Ginger Kombucha 750 ml
};

export function shelfStableFermentCeiling(barcode: string): number | undefined {
  return SHELF_STABLE_FERMENT_SCORES[barcode];
}

export const SHELF_STABLE_FERMENT_REASON =
  "Shelf-stable ferment: sold from the ambient shelf with a long shelf life, so it is scored as a low-sugar drink and not as a chilled, unpasteurised live ferment.";
