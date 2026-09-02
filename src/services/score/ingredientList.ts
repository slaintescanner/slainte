import type { Product } from "@/services/products/types";
import { additiveByCode, additiveByName, additiveCodeFromText } from "./additives";
import type { Concern } from "./types";

export interface IngredientEntry {
  /** Name as printed on the label, tidied up. */
  name: string;
  /** Canonical display name, for example "E171 Titanium dioxide". */
  displayName: string;
  concern: Concern;
  /** What the ingredient does in the product. */
  role?: string | undefined;
  /** Why Sláinte rates it this way, in plain language. */
  explanation: string;
  evidence?: "strong" | "moderate" | "limited" | "insufficient" | undefined;
}

interface KnownIngredient {
  match: RegExp;
  name: string;
  concern: Concern;
  role: string;
  explanation: string;
  evidence: IngredientEntry["evidence"];
}

/**
 * Reference for ingredients that are not E numbers. Concern reflects how much
 * current evidence supports limiting intake, never a claim about one serving.
 */
const KNOWN: KnownIngredient[] = [
  {
    match: /hydrogenated|hydrog[eé]n[eé]e?s?|trans fat/i,
    name: "Partially hydrogenated fat",
    concern: "high",
    role: "Fat used for texture and shelf life",
    explanation:
      "Partially hydrogenated fats are the main source of industrial trans fats, which raise cardiovascular risk and are restricted in the EU.",
    evidence: "strong",
  },
  {
    match: /nitrite curing salt|curing salt/i,
    name: "Curing salt",
    concern: "high",
    role: "Preserves cured meat",
    explanation:
      "Curing salts carry nitrites, which can form nitrosamines. Processed meat is classified as carcinogenic to humans by IARC.",
    evidence: "strong",
  },
  {
    match: /glucose[- ]fructose syrup|high fructose corn syrup|fructose syrup|sirop de glucose[- ]fructose|jarabe de glucosa/i,
    name: "Glucose fructose syrup",
    concern: "moderate",
    role: "Sweetener",
    explanation:
      "A refined liquid sugar that adds free sugars without fibre. Worth limiting rather than avoiding outright.",
    evidence: "moderate",
  },
  {
    match: /palm oil|palm fat|palm kernel|huile de palme|aceite de palma|palm(?:in|itin)?fett|olio di palma/i,
    name: "Palm oil",
    concern: "moderate",
    role: "Fat for texture and shelf life",
    explanation:
      "High in saturated fat, and refining can create process contaminants. Fine occasionally, less so as a daily staple.",
    evidence: "moderate",
  },
  {
    match: /lecithin|l[eé]cithine|lecitina/i,
    name: "Lecithin",
    concern: "none",
    role: "Emulsifier",
    explanation: "A common emulsifier from soy or sunflower with no specific concern on file.",
    evidence: "strong",
  },
  {
    match: /^sugar$|^sucre|az[uú]car|zucker|zucchero|cane sugar|invert sugar|dextrose|maltodextrin|glucose syrup/i,
    name: "Added sugar",
    concern: "low",
    role: "Sweetener",
    explanation:
      "Counts towards free sugars. The nutrition part of the score already reflects how much is in this product.",
    evidence: "strong",
  },
  {
    match: /\bsalt\b|sodium chloride|^sel\b|^sal\b|^salz\b/i,
    name: "Salt",
    concern: "low",
    role: "Flavour and preservation",
    explanation:
      "Common and useful in small amounts. The nutrition part of the score already accounts for the level here.",
    evidence: "strong",
  },
  {
    match: /flavouring|flavoring|natural flavour|artificial flavour|ar[oô]mes?\b|vanillin|vanilline|aroma/i,
    name: "Flavourings",
    concern: "low",
    role: "Flavour",
    explanation:
      "Authorised flavourings do not have to be named individually, so the label gives little detail. No specific concern on file.",
    evidence: "limited",
  },
  {
    match: /caffeine/i,
    name: "Caffeine",
    concern: "low",
    role: "Stimulant",
    explanation:
      "Well tolerated by most adults up to about 400 mg a day. Worth tracking if you drink several caffeinated products.",
    evidence: "strong",
  },
  {
    match: /whey|lactoserum|lactos[eé]rum|\bmilk\b|\blait\b|leche|milch|cream|cr[eè]me|butter|beurre/i,
    name: "Dairy ingredient",
    concern: "none",
    role: "Dairy base",
    explanation: "A standard food ingredient with no specific concern. Relevant only if you avoid dairy.",
    evidence: "strong",
  },
];

const NOISE =
  /^(?:contains?|may contain|of which|ingredients?|ingr[eé]dients?|and|or|traces of|sans .*|without .*|free from .*|peut contenir.*|emulsifiants?|[eé]mulsifiants?|emulsifiers?|conservateurs?|preservatives?|antioxydants?|antioxidants?|colorants?|colours?|colors?|stabilisers?|stabilisants?|thickeners?|[eé]paississants?)$/i;

/** Splits a label ingredient list into individual ingredients. */
export function parseIngredients(text: string): string[] {
  const flattened = text
    // Strip quantities first so decimal commas like "7,4%" do not split an ingredient.
    .replace(/\d+(?:[.,]\d+)?\s?%/g, " ")
    .replace(/[()\[\]{}]/g, ",")
    .replace(/\*|\u00a0/g, " ")
    .replace(/\s+/g, " ");

  const seen = new Set<string>();
  const out: string[] = [];

  for (const part of flattened.split(/,|;|:|\./)) {
    const cleaned = part
      .replace(/\d+([.,]\d+)?\s?%?/g, "")
      .replace(/^[\s\-_]+|[\s\-_]+$/g, "")
      .trim();
    if (cleaned.length < 2 || cleaned.length > 60) continue;
    if (NOISE.test(cleaned)) continue;
    const key = cleaned.toLowerCase();
    if (seen.has(key)) continue;
    seen.add(key);
    out.push(cleaned);
  }

  return out;
}

function titleCase(value: string): string {
  return value.charAt(0).toUpperCase() + value.slice(1);
}

function assessOne(raw: string): IngredientEntry {
  const code = additiveCodeFromText(raw);
  const byCode = code ? additiveByCode(code) : undefined;
  if (code && byCode) {
    return {
      name: titleCase(raw),
      displayName: `${code} ${byCode.name}`,
      concern: byCode.concern,
      role: "Additive",
      explanation: byCode.explanation,
      evidence: byCode.evidenceLevel,
    };
  }

  const byName = additiveByName(raw);
  if (byName) {
    return {
      name: titleCase(raw),
      displayName: `${byName.code} ${byName.record.name}`,
      concern: byName.record.concern,
      role: "Additive",
      explanation: byName.record.explanation,
      evidence: byName.record.evidenceLevel,
    };
  }

  const known = KNOWN.find((entry) => entry.match.test(raw));
  if (known) {
    return {
      name: titleCase(raw),
      displayName: titleCase(raw),
      concern: known.concern,
      role: known.role,
      explanation: known.explanation,
      evidence: known.evidence,
    };
  }

  if (code) {
    return {
      name: titleCase(raw),
      displayName: code,
      concern: "none",
      role: "Additive",
      explanation:
        "An authorised additive with no specific concern on file at typical use levels in Sláinte's reference.",
      evidence: "insufficient",
    };
  }

  return {
    name: titleCase(raw),
    displayName: titleCase(raw),
    concern: "none",
    explanation: "A standard food ingredient with no concern on file at normal intake.",
    evidence: "moderate",
  };
}

const ORDER: Record<Concern, number> = { high: 0, moderate: 1, low: 2, none: 3 };

/**
 * Builds the ingredient by ingredient breakdown shown on the product page.
 * Label ingredients come first, then any additive tags the label text missed.
 */
export function assessIngredientList(product: Product): IngredientEntry[] {
  const entries: IngredientEntry[] = [];
  const seen = new Set<string>();

  const push = (entry: IngredientEntry) => {
    const key = entry.displayName.toLowerCase();
    if (seen.has(key)) return;
    seen.add(key);
    entries.push(entry);
  };

  if (product.ingredientsText) {
    for (const raw of parseIngredients(product.ingredientsText)) push(assessOne(raw));
  }

  for (const tag of product.additives) {
    const entry = assessOne(tag);
    // Unknown codes are usually already listed by name on the label.
    if (entry.concern === "none" && entry.evidence === "insufficient") continue;
    push(entry);
  }

  return entries.sort((a, b) => ORDER[a.concern] - ORDER[b.concern]);
}

export function concernLabel(concern: Concern): string {
  switch (concern) {
    case "high":
      return "Higher attention";
    case "moderate":
      return "Some attention";
    case "low":
      return "Low attention";
    default:
      return "No attention flags";
  }
}
