/**
 * Presentation-only product title. Source names from open databases are long
 * and repetitive ("Duneen Greek style 0% fat natural Irish yogurt milk"), so
 * the heading shows a short, human version. Nothing here affects metadata,
 * search or scoring.
 */

const MAX_WORDS = 5;
const MAX_CHARS = 40;

/** Fragments that add nothing once the product is already named. */
const NOISE =
  /^(natural|organic|irish|british|original|classic|style|new|fresh|pure|whole|low|fat|free|milk|product|pack|value|range|brand)$/i;

const SPEC = /^\d+([.,]\d+)?\s*(%|g|kg|ml|l|cl|oz|kcal)?$/i;

function words(value: string): string[] {
  return value
    .replace(/[\u2019']/g, "'")
    .split(/\s+/)
    .filter(Boolean);
}

/** Removes trailing noise, keeping at least the first two words. */
function trimTail(parts: string[]): string[] {
  const out = [...parts];
  while (out.length > 2) {
    const last = out[out.length - 1]!;
    const bare = last.replace(/[^\w%.,]/g, "");
    if (NOISE.test(bare) || SPEC.test(bare)) out.pop();
    else break;
  }
  return out;
}

export function shortProductName(product: {
  name?: string | null | undefined;
  brand?: string | null | undefined;
}): string {
  const brand = (product.brand ?? "").trim();
  let name = (product.name ?? "").trim();

  // Do not repeat the brand when the source name already leads with it.
  if (brand && name.toLowerCase().startsWith(brand.toLowerCase())) {
    name = name.slice(brand.length).trim();
  }

  let parts = words([brand, name].filter(Boolean).join(" "));
  // Drop mid-name spec fragments such as "0%" or "0% fat".
  parts = parts.filter((part, index) => index < 2 || !SPEC.test(part.replace(/[^\w%.,]/g, "")));
  parts = trimTail(parts);

  if (parts.length > MAX_WORDS) parts = parts.slice(0, MAX_WORDS);

  let result = parts.join(" ");
  if (result.length > MAX_CHARS) {
    const cut = result.slice(0, MAX_CHARS);
    const boundary = cut.lastIndexOf(" ");
    result = (boundary > 12 ? cut.slice(0, boundary) : cut).trim();
  }

  return result || (product.name ?? "Product");
}
