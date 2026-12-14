/**
 * Presentation-only product title. Source names from open databases are long
 * and repetitive ("Duneen Greek style 0% fat natural Irish yogurt milk"), so
 * the heading shows a short, human version. Nothing here affects metadata,
 * search or scoring.
 */

const MAX_WORDS = 5;
const MAX_CHARS = 40;

/** Fragments that add nothing once the product is already named. */
const NOISE = /^(natural|irish|british|pure|new|milk|product|pack|value|range|brand)$/i;

/** Words that only exist to qualify a spec, e.g. the "fat" in "0% fat". */
const SPEC_TAIL = /^(fat|fats|sugar|sugars|salt|alcohol|abv)$/i;

const SPEC = /^\d+([.,]\d+)?\s*(%|g|kg|ml|l|cl|oz|kcal)?$/i;

const VERIFIED_FLAVOUR_TITLES: Record<string, string> = {
  "5392001006750": "Live Lemon Soda",
  "5392001006354": "Exotic Tropical Soda",
  "5392001006316": "Organic Raspberry Kombucha",
  "label-aak-ginger-lemon-kombucha": "Ginger Lemon Kombucha",
  "label-aak-guava-grapefruit-kombucha": "Guava Grapefruit Kombucha",
  "5391530050890": "Unflavoured Whey Protein",
  "5099649004468": "High Protein Strawberry Yogurt",
  "5391525160030": "Dark Chocolate Corn Cakes",
  "0299001000065": "Vanilla Bean Ice Cream",
  "0299001000072": "Atlantic Sea Salt Ice Cream",
  "0299001000089": "Brown Butter Ice Cream",
  "0299001000096": "Honeycomb & Vanilla Ice Cream",
  "0299001000102": "Chocolate Salted Caramel Ice Cream",
  "0299001000119": "Salted Caramel Ice Cream",
  "0299001000157": "Irish Coffee Ice Cream",
  "5391547820004": "Irish Ice Cream",
  "2000000000060": "Gluten Free Porridge Oats (5kg)",
  "2000000000077": "Gluten Free Porridge Oats",
  "2000000000084": "Organic Overnight Oats",
  "2000000000091": "Gluten Free Bread Mix",
};

function bare(part: string): string {
  return part.replace(/[^\w%.,]/g, "");
}

function words(value: string): string[] {
  return value
    .replace(/[\u2019']/g, "'")
    .split(/\s+/)
    .filter(Boolean);
}

export function shortProductName(product: {
  barcode?: string | null | undefined;
  name?: string | null | undefined;
  brand?: string | null | undefined;
}): string {
  // Keep verified flavour titles intact rather than stripping meaningful words.
  const verifiedTitle = product.barcode ? VERIFIED_FLAVOUR_TITLES[product.barcode] : undefined;
  if (verifiedTitle) return verifiedTitle;
  const brand = (product.brand ?? "").trim();
  let name = (product.name ?? "").trim();

  // Do not repeat the brand when the source name already leads with it.
  if (brand && name.toLowerCase().startsWith(brand.toLowerCase())) {
    name = name.slice(brand.length).trim();
  }

  const parts = words([brand, name].filter(Boolean).join(" "));
  const kept: string[] = [];
  parts.forEach((part, index) => {
    const token = bare(part);
    if (index >= 1) {
      // Drop spec fragments such as "0%" and the qualifier that follows them.
      if (SPEC.test(token)) return;
      const previous = bare(parts[index - 1] ?? "");
      if (SPEC.test(previous) && SPEC_TAIL.test(token)) return;
      if (NOISE.test(token)) return;
    }
    kept.push(part);
  });

  let short = kept.length >= 2 ? kept : parts;
  // Long brand names ("The Happy Pear") should not eat the product's own words.
  const brandWords = words(brand).length;
  const limit = MAX_WORDS + Math.max(0, brandWords - 2);
  if (short.length > limit) short = short.slice(0, limit);
  // Never end a heading on a dangling connector such as "&" or "and".
  while (short.length > 2 && /^(&|and|\+|with|in|of|,)$/i.test(short[short.length - 1] ?? "")) {
    short = short.slice(0, -1);
  }

  let result = short.join(" ");
  if (result.length > MAX_CHARS) {
    const cut = result.slice(0, MAX_CHARS);
    const boundary = cut.lastIndexOf(" ");
    result = (boundary > 12 ? cut.slice(0, boundary) : cut).trim().replace(/\s+(&|and|\+|with|of)$/i, "");
  }

  return result || (product.name ?? "Product");
}
