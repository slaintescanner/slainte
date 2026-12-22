import type { Product } from "@/services/products/types";
import type { SláinteScoreResult } from "./types";
import { makerProfile } from "@/services/products/makerProfiles";
import { isIrishProduct } from "@/services/products/irish";

/**
 * Products first added to the catalogue from this moment get a label-driven
 * one-liner and summary, and so does any older product once it is re-scanned.
 * Display only: nothing here changes a score.
 */
export const DYNAMIC_COPY_FROM = "2026-12-02T10:30:00Z";

export function usesDynamicCopy(product: Product): boolean {
  const from = Date.parse(DYNAMIC_COPY_FROM);
  // New to the catalogue, or scanned again since the engine went live.
  return [product.createdAt, product.lastScannedAt].some((t) => !!t && Date.parse(t) >= from);
}

/** Drops bracketed sub-lists whole, however deeply they nest, so "Yogurt (92%) [Milk, Cultures (A, B)]" reads "Yogurt". */
function withoutBrackets(text: string): string {
  let out = "";
  let depth = 0;
  for (const c of text) {
    if (c === "(" || c === "[") depth++;
    else if (c === ")" || c === "]") depth = Math.max(0, depth - 1);
    else if (depth === 0) out += c;
  }
  return out;
}

/** Top-level label ingredients, sub-lists and percentages stripped. */
export function leadingIngredients(text: string | undefined): string[] {
  if (!text) return [];
  // Pack text after the list (allergy box, maker address, phone) is not an ingredient.
  const end = text.search(/\b(?:allerg(?:y|ens?)\s*(?:advice)?\s*:?|tel\s*:|contains\s*:|may contain|gluten free\s*\/|store in|best before)/i);
  if (end > 0) text = text.slice(0, end);
  const parts: string[] = [];
  let depth = 0;
  let start = 0;
  for (let i = 0; i <= text.length; i++) {
    const c = text[i];
    if (c === "(" || c === "[") depth++;
    if (c === ")" || c === "]") depth = Math.max(0, depth - 1);
    if (i === text.length || ((c === "," || c === ";") && depth === 0)) {
      parts.push(text.slice(start, i));
      start = i + 1;
    }
  }
  return parts
    .map((p) =>
      withoutBrackets(p)
        .replace(/^\s*ingredients?\s*:/i, "")
        .replace(/\d+(?:[.,]\d+)?\s*%/g, "")
        .replace(/&/g, " and ")
        .replace(/[*.:_]/g, "")
        .replace(/\s+/g, " ")
        .trim()
        .toLowerCase(),
    )
    .filter(Boolean);
}

/** Only short, plain names are printed, so a messy label never reads badly. */
const printable = (name: string) => /^[a-zà-ÿ' -]+$/i.test(name) && name.split(" ").length <= 5;

const joinList = (items: string[]) =>
  items.length <= 1 ? items.join("") : `${items.slice(0, -1).join(", ")} and ${items.at(-1)}`;

const cap = (s: string) => s.charAt(0).toUpperCase() + s.slice(1);
const g = (v: number) => `${Math.round(v * 10) / 10} g`;
const num = (v: unknown): v is number => typeof v === "number" && Number.isFinite(v);

function origin(product: Product): string | null {
  return makerProfile(product.brand)?.origin ?? (isIrishProduct(product) ? "an Irish brand" : null);
}

function labelFacts(product: Product) {
  const all = leadingIngredients(product.ingredientsText);
  // Keep the ingredient inside the role brackets for display. The raw label
  // and ingredient count remain unchanged, as does all scoring.
  const displayIngredients = leadingIngredients(product.ingredientsText?.replace(
    /\bhumectants?\s*[:]?\s*\(([^)]+)\)/gi, "$1",
  ));
  // Water is a real ingredient, but rarely the useful part of a food's story.
  const lead = displayIngredients.filter((item) => printable(item) && item !== "water").slice(0, 3).map((item) => {
    if (/^(?:glycerol|glycerin|glycerine)$/.test(item)) return `${item} (which holds moisture and stops it drying out)`;
    if (item === "humectant" || item === "humectants") return "an ingredient that holds moisture and stops it drying out";
    if (/^hydroly[sz]ed collagen$/.test(item)) return "collagen protein broken down into smaller pieces";
    return item;
  });
  const text = [product.name, product.category, ...(product.nutriments.categoryTags ?? [])].join(" ").toLowerCase();
  const label = product.ingredientsText?.toLowerCase() ?? "";
  const ingredientLabel = label.replace(/\b(?:no|without|free from)\s+palm(?:\s+(?:oil|fat))?|\bpalm(?:\s+(?:oil|fat))?[- ]free\b/g, "");
  return { all, lead, text, label, palm: /\bpalm(?:\s+kernel)?\s+(?:oil|fat)\b/.test(ingredientLabel) };
}

/** The sugar the label itself lists as an ingredient, in the label's own words, if it lists one. */
function addedSugar(all: string[], label: string): string | null {
  const found = all.find((item) => printable(item) && /\b(?:sugar|honey|syrup)\b/.test(item) && !/\b(?:free|no|reduced)\b/.test(item));
  if (found) return found.replace(/^organic /, "");
  // Sugar inside a compound ingredient's brackets is still sugar in the recipe.
  const claims = /\b(?:no|without|free from)\s+(?:added\s+)?sugars?\b|\bsugar[- ]free\b/g;
  return /\b(?:cane sugar|brown sugar|sugar|honey|[a-z]+ syrup)\b/.exec(label.replace(claims, ""))?.[0] ?? null;
}

const FRUIT = /\b(strawberr(?:y|ies)|raspberr(?:y|ies)|blueberr(?:y|ies)|peach(?:es)?|mango|cherr(?:y|ies)|apricots?|bananas?|passion fruit|rhubarb|lemon|coconut)\b/;

/** A one-liner written from this product's own label, or null to fall back. */
export function dynamicOneLiner(product: Product, score: SláinteScoreResult): string | null {
  if (score.criticalFlag) return null;
  const { all, lead, text, label, palm } = labelFacts(product);
  if (all.length === 0) return null;
  const n = product.nutriments;
  const from = origin(product);
  const tail = from ? `, from ${from}` : "";

  if (all.length === 1 && lead.length === 1) return `Just ${lead[0]} and nothing else${tail}.`;
  if (score.sweetenerCount >= 2)
    return `${score.sweetenerCount} sweeteners in this one. The sugar figure doesn't tell the whole story.`;
  if (palm) return lead.length >= 1
    ? `${cap(joinList(lead.slice(0, 2)))} in this one, with palm fat further down the label.`
    : "Palm fat is on this label. Worth knowing before it goes in the trolley.";
  if (/\bmayonnaise\b/.test(text) && /\begg\b/.test(label) && /\boil\b/.test(lead.join(" ")))
    return "Oil and eggs for the sandwich. A dollop does the job; no need to drown it.";
  if (/\b(?:soft drinks?|cola|lemonade)\b/.test(text) && num(n.sugars100g) && n.sugars100g >= 8)
    return `A sweet fizzy drink at ${g(n.sugars100g)} of sugar per 100 ml. Easy to drink more than you'd think.`;
  if (/\bgranola\b/.test(text) && /white chocolate/.test(label))
    return "Oats with white chocolate mixed in. Fairly fancy company for your morning milk.";
  if (/\bmince pies?\b/.test(text) && /\bbutter\b/.test(label))
    return "Butter pastry and sweet fruit filling. A job for the kettle and a quiet five minutes.";
  if (/\bchristmas pudding\b/.test(text) && /sultanas|raisins|currants/.test(label))
    return "Dried fruit and spice in a Christmas pudding. A small slice is plenty after the dinner.";
  if (/\bginger\b/.test(text) && /\bchocolate\b/.test(label) && /\bsugar\b/.test(label))
    return "Ginger with a chocolate coat, and sugar tucked into the recipe. Still very much a sweet.";
  if (/\bpeppermint\b/.test(text) && /\bchocolate\b/.test(label))
    return "Chocolate with a peppermint kick. Easy to keep picking at after dinner.";
  if (/\bsoups?\b/.test(text) && /\b(?:carrots?|potatoes?|leeks?|tomatoes?|peas)\b/.test(lead.join(" ")))
    return `${cap(joinList(lead.slice(0, 2)))} in the bowl${tail}. Grand with a bit of bread.`;
  if (/\b(?:crisps?|chips)\b/.test(text) && /\bpotatoes\b/.test(lead.join(" ")))
    return num(n.salt100g) && n.salt100g >= 1.5
      ? "Spuds with a salty crunch. A sharing bag can be fairly optimistic naming."
      : "Spuds and seasoning for a bit of crunch. Still a bag of crisps, mind.";
  const sugar = addedSugar(all, label);
  if (/\b(?:yogurt|yoghurt|kefir)\b/.test(text) && /\b(?:milk|yogurt|yoghurt)\b/.test(lead.join(" "))) {
    if (score.sweetenerCount > 0) return "Milk at the heart of it, with a sweetener doing some of the flavour work.";
    const fruit = lead.find((item) => FRUIT.test(item))?.replace(/^organic /, "") ?? FRUIT.exec(label)?.[0];
    if (sugar) return `${fruit ? `${cap(lead[0]!)} with ${fruit}` : cap(joinList(lead.slice(0, 2)))}, sweetened with ${sugar}${tail}.`;
    if (fruit) return `${cap(lead[0]!)} with ${fruit} and no sugar added on the label${tail}.`;
    return num(n.protein100g) && n.protein100g >= 8
      ? `${cap(joinList(lead.slice(0, 2)))}, with ${g(n.protein100g)} of protein per 100 g and no sugar added${tail}.`
      : `${cap(joinList(lead.slice(0, 2)))}, with no sugar added on the label${tail}.`;
  }
  if (num(n.sugars100g) && n.sugars100g >= 22.5)
    return lead.length >= 2
      ? `${cap(joinList(lead.slice(0, 2)))} in this one. Fairly sweet at ${g(n.sugars100g)} of sugar per 100 g.`
      : `${g(n.sugars100g)} of sugar per 100 g in this one. A small helping is the way to go.`;
  if (/\b(?:bread|loaf)\b/.test(text) && /\bflour\b/.test(lead.join(" ")))
    return `${cap(joinList(lead.slice(0, 2)))} for the toast or sandwich${tail}.`;
  if (lead.length >= 1) {
    // Say the one thing the label makes worth saying, rather than a filler ending.
    const fact =
      num(n.protein100g) && n.protein100g >= 10
        ? `with ${g(n.protein100g)} of protein per 100 g`
        : sugar && !lead.some((item) => item.endsWith(sugar))
          ? `sweetened with ${sugar}`
          : num(n.saturatedFat100g) && n.saturatedFat100g >= 5
            ? `with ${g(n.saturatedFat100g)} of saturated fat per 100 g`
            : all.length <= 5 && score.additives.length === 0 && !sugar
              ? `with only ${all.length} ingredients on the label`
              : null;
    if (fact) return `${cap(joinList(lead))}, ${fact}${tail}.`;
    return `${cap(joinList(lead.slice(0, 2)))} ${lead.length === 1 ? "leads" : "lead"} the label${tail}.`;
  }
  return "The label has a bit going on. The breakdown below is worth a look.";
}

/** One label-based sentence, with the useful figures and their context. */
export function dynamicSummary(product: Product, score: SláinteScoreResult): string | null {
  const { all, lead, text, palm } = labelFacts(product);
  if (all.length === 0) return null;
  const additives = score.additives.length;
  const first =
    all.length === 1 && lead.length === 1
      ? `Just ${lead[0]}`
      : lead.length >= 1 ? `${/\bprotein\s+bars?\b/.test(text) ? "A protein bar made" : "Made"} with ${joinList(lead)}` : "A mixed recipe";
  const recipeNotes = [
    ...(palm ? ["palm fat"] : []),
    ...(additives > 0 ? [`${additives} additive${additives === 1 ? "" : "s"}${score.sweetenerCount ? ` (${score.sweetenerCount} artificial sweetener${score.sweetenerCount === 1 ? "" : "s"})` : ""}`] : []),
  ];
  const recipe = first + (recipeNotes.length ? `, including ${joinList(recipeNotes)}` : "");
  const n = product.nutriments;
  const liquid = /\b(?:drinks?|cola|lemonade|water|juice|kombucha)\b/.test(text) && !/\b(?:powder|mix|syrup)\b/.test(text);
  const unit = liquid ? "100 ml" : "100 g";
  const good: string[] = [];
  const watch: string[] = [];
  if (num(n.fibre100g) && n.fibre100g >= 6) good.push(`${g(n.fibre100g)} of ${n.fibre100gEstimated ? "estimated " : ""}fibre`);
  if (num(n.protein100g) && n.protein100g >= 10) good.push(`${g(n.protein100g)} of protein`);
  if (num(n.sugars100g) && n.sugars100g >= (liquid ? 2.5 : 22.5)) watch.push(`${g(n.sugars100g)} of sugar`);
  if (num(n.saturatedFat100g) && n.saturatedFat100g >= 5) watch.push(`${g(n.saturatedFat100g)} of saturated fat`);
  if (num(n.salt100g) && n.salt100g >= (/\b(?:sauce|mayonnaise|dressing)\b/.test(text) ? 1 : 1.5)) watch.push(`${g(n.salt100g)} of salt`);
  if (watch.length) {
    const context = liquid ? "easy to take in quickly in a drink" : /\b(?:sauce|mayonnaise|dressing)\b/.test(text)
      ? "worth keeping in mind when you pour or squeeze" : "worth keeping in mind when you're helping yourself";
    return `${recipe}; ${good.length ? `${joinList(good)} alongside ` : ""}${joinList(watch)} per ${unit} ${watch.length > 1 || good.length ? "are" : "is"} ${context}.`;
  }
  if (good.length) return `${recipe}, with ${joinList(good)} per ${unit}.`;
  if (num(n.sugars100g)) return `${recipe}, with ${g(n.sugars100g)} of sugar per ${unit}.`;
  if (num(n.energyKcal100g)) return `${recipe}, at ${Math.round(n.energyKcal100g)} kcal per ${unit}.`;
  return `${recipe}; check the declared nutrition below for the rest of the picture.`;
}
