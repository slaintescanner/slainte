/** Snack format wins over meat or cheese words used only as a flavour. */
export function crispShelf(product: { name?: string | undefined; brand?: string | null | undefined }): "crisps" | "tortilla_chips" | null {
  const text = `${product.name ?? ""} ${product.brand ?? ""}`.toLowerCase();
  // Walkers packs often name only the range or flavour; "oven" below is there for oven chips.
  if (/\bwalkers\b/.test(text) && /\b(?:oven )?baked\b|\bcheese (?:&|and) onion\b|\bsalt (?:&|and) vinegar\b|\bready salted\b|\bprawn cocktail\b|\bsmoky bacon\b/.test(text) && !/shortbread|biscuit|cookie|oat/.test(text)) return "crisps";
  if (/\b(?:wraps?|bread|chocolate|cookies?|biscuits?|fish|frozen|oven|fries|protein|rice|seaweed|gnocchi|cracker|wheat|rye)\b/.test(text) || /\b(?:cheddar|parmesan|mozzarella|cheese) crisps\b/.test(text)) return null;
  if (/\b(?:tortilla (?:chips?|trees?|rolls)|nacho chips|nachos|doritos|takis)\b/.test(text) || /\bflavour tortilla\b/.test(text)) return "tortilla_chips";
  if (/\b(?:crisps?|potato chips|chipsticks|tayto|hunky dorys|o['’]?\s*donnells|keogh['’]?s)\b/.test(text)) return "crisps";
  return null;
}