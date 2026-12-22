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

const UNIT = /^(%|g|kg|ml|l|cl|oz|kcal|litres?|liters?|grams?|pack|pk)$/i;

const SPEC = /^\d+([.,]\d+)?\s*(%|g|kg|ml|l|cl|oz|kcal)?$/i;

const VERIFIED_FLAVOUR_TITLES: Record<string, string> = {
  "5391528040292": "Chilli & Lime Tortilla Chips",
  "5392001006750": "Live Lemon Soda",
  "5392001006354": "Exotic Tropical Soda",
  "5392001006316": "Organic Raspberry Kombucha",
  "label-aak-ginger-lemon-kombucha": "Ginger Lemon Kombucha",
  "label-aak-guava-grapefruit-kombucha": "Guava Grapefruit Kombucha",
  "5391524930245": "Organic Light Coconut Milk",
  "7622201726065": "Milk Tray",
  "5000159570701": "Celebrations",
  "5054267015890": "Sport Orange",
  "5034033001166": "Detox Mandarin & Orange",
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
  "5099749001817": "Goats Milk",
  "5099649004505": "Whole Milk Cottage Cheese",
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

  // The heading names the product, not the company: the brand shows on its own
  // line, so strip it wherever the source name repeats it.
  if (brand) {
    const escaped = brand.replace(/[.*+?^${}()|[\]\\]/g, "\\$&").replace(/\s+/g, "\\s+");
    const stripped = name.replace(new RegExp(`(^|\\s)${escaped}(?=\\s|$)`, "gi"), " ").replace(/\s+/g, " ").trim();
    if (/[a-z]/i.test(stripped)) name = stripped;
  }

  const parts = words(name);
  const kept: string[] = [];
  parts.forEach((part, index) => {
    const token = bare(part);
    // Drop pack sizes and specs such as "330ml" or "0%" and the qualifier after them.
    const previous = bare(parts[index - 1] ?? "");
    const next = bare(parts[index + 1] ?? "");
    // A bare number stays ("Omega 3") unless a unit follows it ("430 ml").
    if (SPEC.test(token) && (!/^\d+([.,]\d+)?$/.test(token) || UNIT.test(next))) return;
    if (/^\d+([.,]\d+)?$/.test(previous) && UNIT.test(token)) return;
    if (/^x\d+$/i.test(token)) return;
    if (SPEC.test(previous) && SPEC_TAIL.test(token)) return;
    if (index >= 1 && NOISE.test(token)) return;
    kept.push(part);
  });

  let short = kept.length >= 1 ? kept : parts;
  if (short.length > MAX_WORDS) short = short.slice(0, MAX_WORDS);
  // Never end a heading on a dangling connector such as "&" or "and".
  while (short.length > 1 && /^(&|and|\+|with|in|of|,)$/i.test(short[short.length - 1] ?? "")) {
    short = short.slice(0, -1);
  }

  let result = short.join(" ").replace(/[,;:\s]+$/, "");
  if (result.length > MAX_CHARS) {
    const cut = result.slice(0, MAX_CHARS);
    const boundary = cut.lastIndexOf(" ");
    result = (boundary > 12 ? cut.slice(0, boundary) : cut).trim().replace(/\s+(&|and|\+|with|of)$/i, "");
  }

  return result || (product.name ?? "Product");
}
