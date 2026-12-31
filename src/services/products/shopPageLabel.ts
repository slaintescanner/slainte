// Reads the ingredient list and the per 100 g nutrition table out of the visible text of a
// retailer's product page. Browser-safe and deterministic: it only keeps what the page states,
// and returns nothing for a figure it cannot place with confidence, so a shop page is never
// scored on a guessed label.

export type ShopPageLabel = {
  ingredients: string | null;
  /** Open Food Facts style keys, per 100 g or 100 ml. Empty when the page has no usable table. */
  nutriments: Record<string, number>;
};

const NUMBER = String.raw`(?:<\s*)?(\d+(?:[.,]\d+)?)`;
const grams = (label: string) =>
  new RegExp(
    String.raw`^[ \t]*${label}[\s:]*(?:${NUMBER}[ \t]*g(?![a-z])|(0(?:[.,]0+)?)(?=[ \t]*(?:\n|$)))`,
    "im",
  );

const ROWS: [string, RegExp][] = [
  ["fat_100g", grams(String.raw`fat`)],
  ["saturated-fat_100g", grams(String.raw`(?:of which\s*)?-?\s*saturate[sd]?(?:\s*fat)?`)],
  ["carbohydrates_100g", grams(String.raw`carbohydrates?`)],
  ["sugars_100g", grams(String.raw`(?:of which\s*)?-?\s*sugars?`)],
  ["fiber_100g", grams(String.raw`fib(?:re|er)`)],
  ["proteins_100g", grams(String.raw`proteins?`)],
  ["salt_100g", grams(String.raw`salt`)],
];

const toNumber = (v: string) => Number(v.replace(",", "."));

function readTable(window: string): Record<string, number> {
  const out: Record<string, number> = {};
  for (const [key, pattern] of ROWS) {
    const match = pattern.exec(window);
    const value = match?.[1] ?? match?.[2];
    if (value !== undefined) out[key] = toNumber(value);
  }
  const kcal = /(\d+(?:[.,]\d+)?)\s*kcal/i.exec(window)?.[1];
  const kj = /(\d+(?:[.,]\d+)?)\s*kj/i.exec(window)?.[1];
  let energy =
    kcal !== undefined ? toNumber(kcal) : kj !== undefined ? toNumber(kj) / 4.184 : undefined;
  // Some shop pages print the two energy figures under each other's unit; kJ is always the larger.
  if (kcal !== undefined && kj !== undefined && toNumber(kj) < toNumber(kcal))
    energy = toNumber(kj);
  if (energy !== undefined) out["energy-kcal_100g"] = Math.round(energy * 10) / 10;
  return out;
}

function plausible(n: Record<string, number>): boolean {
  for (const [key, value] of Object.entries(n)) {
    if (!Number.isFinite(value) || value < 0) return false;
    if (key === "energy-kcal_100g" ? value > 900 : value > 100) return false;
  }
  const fat = n["fat_100g"];
  const sat = n["saturated-fat_100g"];
  const carbs = n["carbohydrates_100g"];
  const sugars = n["sugars_100g"];
  if (fat !== undefined && sat !== undefined && sat > fat + 0.1) return false;
  if (carbs !== undefined && sugars !== undefined && sugars > carbs + 0.1) return false;
  return true;
}

function nutrition(text: string): Record<string, number> {
  let best: Record<string, number> = {};
  // "Per 100g", or the "100g contains" some makers head the column with.
  for (const m of text.matchAll(/per\s*100\s*(?:g|ml)\b|\b100\s*(?:g|ml)\s+contains\b/gi)) {
    const at = m.index ?? 0;
    // Inspect the whole header, including stacked cells. The first figures belong to the
    // first column, so a serving or other quantity before 100 g makes this table unsafe.
    const preceding = text.slice(Math.max(0, at - 400), at);
    const boundaries = [
      ...preceding.matchAll(
        // A "Serving Size: 65g" line above the table is a statement about the pack, not a column.
        /nutrition(?:al)?\s*(?:information|info)?|typical\s*values|\bserving\s*size\s*:[^\n]*\n|\bservings\s*per\s*(?:container|pack)\s*:[^\n]*\n|\b(?:energy|fat|salt|protein|sugars?)\s*:?\s*\d[^\n]*\n/gi,
      ),
    ];
    const boundary = boundaries[boundaries.length - 1];
    const header = boundary
      ? preceding.slice((boundary.index ?? 0) + boundary[0].length)
      : preceding;
    const otherQuantity = [...header.matchAll(/\b(\d+(?:[.,]\d+)?)\s*(?:g|ml)\b/gi)].some(
      (quantity) => toNumber(quantity[1] ?? "0") !== 100,
    );
    if (
      otherQuantity ||
      /\b(?:serving|portion|pack|half|bar|slice|tortilla|pot|can|bottle)\b/i.test(header)
    )
      continue;
    const found = readTable(text.slice(at, at + 1200));
    if (Object.keys(found).length >= Object.keys(best).length) best = found;
  }
  return Object.keys(best).length >= 3 && plausible(best) ? best : {};
}

const HEADING = /^ingredients?\s*:?$/i;
// Section titles that end an ingredient list printed one ingredient per line.
const NEXT_SECTION =
  /^(?:allerg|nutrition|storage|preparation|lifestyle|pack size|package|features|safety|dietary|company|description|product (?:detail|number)|country|recycling|legal|manufacturer|return to|warning|directions|how to use|usage|delivery|\.\.\.read)/i;

// Diet claims, shelf names and placeholders a shop can print under an "Ingredients" heading.
const NOT_AN_INGREDIENT =
  /\b(?:free|vegan|vegetarians?|suitable|baking|cooking|recipes?|see|view|show|read|more|click|pack|label|n\/a|none|not available|information|details|shop|browse|all)\b/i;

function ingredients(lines: string[], productName: string, hasTable: boolean): string | null {
  const found: string[] = [];
  // Entries the page sets out as a complete one-line ingredient section of their own.
  const whole = new Set<string>();
  const keep = (raw: string, complete = false) => {
    const value = raw
      .replace(/^ingredients?\s*:\s*/i, "")
      .replace(/\s+/g, " ")
      .trim();
    if (value.length < 3 || value.length > 4000 || /https?:|www\./i.test(value)) return;
    found.push(value);
    if (complete) whole.add(value);
  };
  for (let i = 0; i < lines.length; i++) {
    const line = lines[i] ?? "";
    if (/^ingredients?\s*:\s*\S/i.test(line)) {
      // "Ingredients: Peanuts (100%)." states the whole of a one-ingredient food on one line.
      const sole = /^ingredients?\s*:\s*([^,.:]{3,60}\(100\s*%\))\.?$/i.exec(line)?.[1];
      if (sole) keep(sole, true);
      else keep(line);
      continue;
    }
    if (!HEADING.test(line)) continue;
    const block: string[] = [];
    let closed = false;
    for (let j = i + 1; j < lines.length && block.length <= 40; j++) {
      const next = lines[j] ?? "";
      if (!next || HEADING.test(next)) continue;
      if (NEXT_SECTION.test(next)) {
        closed = true;
        break;
      }
      block.push(next);
      if (next.includes(",") && block.length === 1) break;
    }
    const first = block[0];
    if (!first) continue;
    // Some shops print one ingredient per line; the list only counts when its section clearly ends.
    if (!first.includes(",") && closed && block.length > 1 && block.every((l) => l.length <= 160))
      keep(block.join(", "));
    else keep(first, closed && block.length === 1);
  }
  // A lone category or menu link is not evidence of ingredients. Retain a single stated
  // ingredient only when it matches the product's name, such as Honey.
  const lists = found.filter((v) => v.includes(","));
  if (lists.length) return lists[lists.length - 1] ?? null;
  const only = found.length === 1 ? found[0] : undefined;
  const normalize = (value: string) => value.trim().toLowerCase();
  if (only && normalize(only) === normalize(productName)) return only;
  // A one-ingredient food, such as pasta, oats or flour, states a single ingredient with no
  // comma. Keep it only when the page also prints a per 100 g table, the line fills a closed
  // Ingredients section alone, and it reads as an ingredient rather than a claim or a link.
  if (!hasTable) return null;
  const single = [...whole].filter(
    (v) =>
      v.length <= 80 && /[a-z]{3}/i.test(v) && !/[.!?:]$/.test(v) && !NOT_AN_INGREDIENT.test(v),
  );
  return single.length === 1 ? (single[0] ?? null) : null;
}

/** The label a shop's product page states, from its visible text. */
export function readShopPageLabel(pageText: string, productName = ""): ShopPageLabel {
  const text = pageText.replace(/\r/g, "").replace(/[|*\\#\t]/g, " ");
  const lines = text.split("\n").map((l) => l.trim());
  const nutriments = nutrition(text);
  return {
    ingredients: ingredients(lines, productName, Object.keys(nutriments).length > 0),
    nutriments,
  };
}

/** The product name a shop page gives, without the shop's own suffix or pack size in brackets. */
export function shopPageProductName(raw: string): string {
  return raw
    .replace(/\s+/g, " ")
    .replace(/\s*[|:-]\s*(?:tesco|dunnes|supervalu|aldi|boots|amazon|storefront)\b.*$/i, "")
    .trim()
    .slice(0, 160);
}
