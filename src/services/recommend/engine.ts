/**
 * Sláinte swap engine. Pure functions only: categorise a product into a
 * comparable shelf, build its comparison profile from the app's own scoring,
 * and explain the real differences between two products.
 */
import type { Product } from "@/services/products/types";
import { calculateFoodScore, meetsFoodMinimumData } from "@/services/score/foodScore";
import { isPetFood } from "@/services/products/petFood";
import { calculateCosmeticScore, isCosmeticProduct, isHouseholdProduct } from "@/services/score/cosmeticScore";
import { calculateSupplementScore, isSupplementProduct } from "@/services/score/supplementScore";
import { additivesFromIngredients, sweetenerCodes } from "@/services/score/additives";
import { bandFor } from "@/services/score/thresholds";
import { crispShelf } from "@/services/products/crispCategory";
import { isIrishProduct } from "@/services/products/irish";

export const ALGORITHM_VERSION = "v7";
/** A swap must beat the original by at least this many points. */
export const MIN_SCORE_GAIN = 8;
export const MAX_SWAPS = 5;

export type SwapCategory = {
  id: string;
  slug: string;
  name: string;
  root: string;
  purpose: string | null;
  keywords: string[];
  excludes: string[];
};

const NON_FOOD_ROOTS = new Set(["personal_care", "household"]);

function normalise(text: string): string {
  return ` ${text.toLowerCase().replace(/[^a-z0-9%]+/g, " ").trim()} `;
}

function contains(haystack: string, needle: string): boolean {
  const n = normalise(needle).trim();
  return n.length > 0 && haystack.includes(` ${n} `);
}

/**
 * Cheese has next to no carbohydrate, so a pack with plenty is a bread, crisp, pasta or meal
 * that is only flavoured or filled with cheese, and never belongs beside real cheese.
 */
export function cheeseIsOnlyAFlavour(product: Product): boolean {
  const carbs = product.nutriments?.carbohydrates100g;
  if (typeof carbs === "number") return carbs > 12;
  return /\b(?:bloomer|loaf|bread|bagels?|crisps?|flavou?r|pizza|pasta|tortell\w+|macaroni|mac|toastie|sandwich|salad|mash|gnocchi|sauce|focaccia|croquettes?)\b|(?:&|and) onion/i.test(product.name);
}

/** A tin of baked beans, whose name says "in tomato sauce" and which is not a tomato sauce. */
export function isBakedBeans(name: string): boolean {
  return /\bbaked beans?\b|\bbeanz\b/i.test(name) && !/pizza|crisp|toastie|nugget|bread|burger|bowl|jacket|\bmeal\b|flavou?r/i.test(name);
}

/** Longest matching keyword wins; a product never crosses food / non-food. */
export function categorise(
  product: Product,
  categories: SwapCategory[],
): { category: SwapCategory; confidence: "high" | "medium" } | null {
  if (isPetFood(product)) return null;
  const household = isHouseholdProduct(product);
  const cosmetic = !household && isCosmeticProduct(product);
  const wantRoot = household ? "household" : cosmetic ? "personal_care" : null;
  const snack = !wantRoot && crispShelf(product);
  if (snack) {
    const category = categories.find((c) => c.slug === snack && c.root === "snacks");
    if (category) return { category, confidence: "high" };
  }
  if (!wantRoot && isBakedBeans(product.name)) {
    const category = categories.find((c) => c.slug === "baked_beans");
    if (category) return { category, confidence: "high" };
  }
  const name = normalise(`${product.name} ${product.brand ?? ""}`);
  const extra = normalise(product.category ?? "");

  let best: { category: SwapCategory; len: number; confidence: "high" | "medium" } | null = null;
  for (const category of categories) {
    if (wantRoot ? category.root !== wantRoot : NON_FOOD_ROOTS.has(category.root)) continue;
    if (category.excludes.some((ex) => contains(name, ex))) continue;
    if (category.slug === "cheese" && cheeseIsOnlyAFlavour(product)) continue;
    for (const keyword of category.keywords) {
      const inName = contains(name, keyword);
      const inCategory = !inName && contains(extra, keyword);
      if (!inName && !inCategory) continue;
      const len = keyword.length + (inName ? 100 : 0);
      if (!best || len > best.len) best = { category, len, confidence: inName ? "high" : "medium" };
    }
  }
  if (!best) return null;
  if (wantRoot === "personal_care") {
    const slug = personalCareShelf(name, best.category.slug);
    if (slug === null) return null;
    const refined = slug === best.category.slug ? null : categories.find((c) => c.slug === slug && c.root === "personal_care");
    if (refined) return { category: refined, confidence: best.confidence };
  }
  return { category: best.category, confidence: best.confidence };
}

const SKIN_SHELVES = new Set(["moisturiser", "face_moisturiser", "body_lotion", "hand_cream"]);
const WASH_SHELVES = new Set(["body_wash", "shampoo", "hair_body_wash"]);

/**
 * Keywords alone put every cream on one shelf and a 2-in-1 wash on whichever word is longer.
 * This reads which part of the body the name says the product is for, so a face cream is only
 * compared with face creams and a plain body wash never with a shampoo. `name` is lower case
 * words separated by single spaces. Null means the product has no fair shelf (a foot or lip cream).
 */
export function personalCareShelf(name: string, slug: string): string | null {
  const text = ` ${name.replace(/\s+/g, " ").trim()} `.replace(/ body shop /g, " ");
  if (SKIN_SHELVES.has(slug)) {
    if (/ (foot|feet|heel|heels|lip|lips|nappy|after sun|aftersun) /.test(text)) return null;
    const hand = / (hand|hands|handcreme|handcream|nail|nails) /.test(text);
    const face = / (face|facial|visage|eye|eyes|day cream|night cream) /.test(text);
    const body = / (body|corps) /.test(text);
    if (hand) return face || body ? "body_lotion" : "hand_cream";
    if (face) return body ? "moisturiser" : "face_moisturiser";
    return body ? "body_lotion" : "moisturiser";
  }
  if (WASH_SHELVES.has(slug)) {
    const hair = / (shampoo|hair) /.test(text);
    const body = / (shower|body|bath) /.test(text);
    if (hair && body) return "hair_body_wash";
    return slug === "hair_body_wash" ? "body_wash" : slug;
  }
  return slug;
}

/** Shelves compared together: an all-over moisturiser sits beside body lotions and face creams, a hand cream beside nothing else. */
export function comparableShelves(slug: string): string[] {
  if (slug === "moisturiser") return ["moisturiser", "body_lotion"];
  if (slug === "face_moisturiser" || slug === "body_lotion") return [slug, "moisturiser"];
  return [slug];
}

export type SwapProfile = {
  score: number;
  band: string;
  protein: number | null;
  sugar: number | null;
  fibre: number | null;
  saturatedFat: number | null;
  salt: number | null;
  calories: number | null;
  ingredientCount: number | null;
  additiveCount: number;
  sweetenerCount: number;
  nonFood: boolean;
  /** Sláinte catalogue category (e.g. "yogurt"), used to keep swaps like-for-like. */
  baseCategory?: string | null;
};

const num = (v: unknown) => (typeof v === "number" && Number.isFinite(v) ? v : null);

/** Profile from the same scoring the product page shows. Null when unscoreable. */
export function profileOf(product: Product): SwapProfile | null {
  if (isPetFood(product)) return null;
  const nonFood = isHouseholdProduct(product) || isCosmeticProduct(product);
  const n = product.nutriments ?? {};
  let score: number | null = null;
  if (nonFood) {
    score = calculateCosmeticScore(product)?.score ?? null;
  } else if (isSupplementProduct(product)) {
    score = calculateSupplementScore(product)?.score ?? null;
  } else {
    if (meetsFoodMinimumData(product)) score = calculateFoodScore(product).score;
  }
  if (score === null) return null;

  const text = product.ingredientsText?.trim();
  const ingredientCount = text ? text.split(/,(?![^()]*\))/).filter((s) => s.trim()).length : null;
  const additives = [...new Set([...product.additives, ...additivesFromIngredients(text)])];
  return {
    score,
    band: bandFor(score).band,
    protein: num(n.protein100g),
    sugar: num(n.sugars100g),
    fibre: num(n.fibre100g),
    saturatedFat: num(n.saturatedFat100g),
    salt: num(n.salt100g),
    calories: num(n.energyKcal100g),
    ingredientCount,
    additiveCount: nonFood ? 0 : additives.length,
    sweetenerCount: nonFood ? 0 : sweetenerCodes(additives).length,
    nonFood,
    baseCategory: crispShelf(product) ? "crisps" : product.category?.toLowerCase() ?? null,
  };
}

/** Irish (539) and UK (50) barcode prefixes. */
export function isIrishOrUk(barcode: string): boolean {
  const code = barcode.replace(/^0+/, "").padStart(13, "0");
  return code.startsWith("539") || code.startsWith("50");
}

export const HELLMANNS_MAYO_BARCODE = "8722700479475";
export const BALLYMALOE_MAYO_BARCODE = "5099229003317";

/** Owner-reviewed pairing; still requires a higher score on the same shelf. */
export function preferredSwapBarcode(barcode: string, brand?: string | null): string | null {
  if (barcode === HELLMANNS_MAYO_BARCODE) return BALLYMALOE_MAYO_BARCODE;
  const odonnells = /^odonnells?$/.test((brand ?? "").toLowerCase().replace(/[^a-z]/g, ""));
  return barcode === "5011096012995" || odonnells ? "0299001000027" : null;
}

export function minimumSwapGain(originalBarcode: string, candidateBarcode: string, strict = true, brand?: string | null): number {
  return preferredSwapBarcode(originalBarcode, brand) === candidateBarcode || !strict ? 1 : MIN_SCORE_GAIN;
}

/** Origin affects ordering only, never the product score or eligibility. */
export function swapPriority(candidate: { barcode: string; brand: string | null; slainte_score: number | null }, country = "IE"): number {
  const boost = country === "GB"
    ? candidate.barcode.startsWith("50") ? 30 : isIrishOrUk(candidate.barcode) ? 10 : 0
    : isIrishProduct(candidate) ? 30 : 0;
  return (candidate.slainte_score ?? 0) + boost;
}

export function sameSwapKind(original: SwapProfile, candidate: SwapProfile, crispComparison: boolean): boolean {
  if (original.nonFood !== candidate.nonFood) return false;
  if (crispComparison) return true;
  return !original.baseCategory || !candidate.baseCategory || original.baseCategory === candidate.baseCategory;
}

/**
 * Words that say what kind of thing a pack is. A shelf is found by keyword, so "all butter
 * mince pies" lands beside butter and "hot chocolate" beside chocolate bars; the kind word
 * shows the keyword was only an ingredient or a flavour.
 */
const KIND_WORDS = [
  "hot chocolate", "drinking chocolate", "ice cream", "mince pies", "mini rolls", "selection box", "advent calendar",
  "pie", "tart", "cake", "roll", "muffin", "brownie", "biscuit", "cookie", "shortbread", "wafer", "croissant", "pastry", "brioche",
  "popcorn", "crisp", "cracker", "salad", "salade", "ensalada", "sandwich", "wrap", "soup", "pizza", "pasta", "noodle", "curry",
  "powder", "polvo", "poudre", "sachet", "oat", "avena", "porridge", "cereal", "granola", "muesli", "yogurt", "yoghurt",
  "milkshake", "shake", "latte", "spread", "sauce", "gravy", "seasoning", "calendar", "mint", "mintoe", "toffee", "fudge", "sweet",
  "chocolate", "butter", "cheese", "milk", "cream", "bread", "juice", "honey", "water",
  "pudding", "mix", "mousse", "dessert", "syrup", "liqueur",
].map((k) => k.split(" ").map(stem).join(" "));

function stem(word: string): string {
  return word.replace(/ies$/, "y").replace(/(?<=[a-rt-z])s$/, "");
}

/** A pack named in French, Spanish or German is rarely on an Irish shelf. */
export function looksImported(name: string): boolean {
  return /\b(?:en|aux|avec|et|con|mit|und|sans|pour|les|los|las|del|des|du|sabor|saveur|geschmack)\b/i.test(name);
}

/**
 * How many of the original's own name words a candidate shares, at most two. Ordering only:
 * a soy sauce is a closer swap for a soy sauce than another sauce from the same shelf.
 */
export function sharedNameWords(original: string, candidate: string): number {
  const words = (name: string) => new Set(normalise(name).trim().split(" ").map(stem).filter((w) => w.length > 2 && !/^(?:and|the|with|for|original|classic)$/.test(w)));
  const theirs = words(candidate);
  return Math.min(2, [...words(original)].filter((w) => theirs.has(w)).length);
}

/** A barcode issued in the United States or Canada: those packs are rarely sold in Irish shops. */
export function northAmericanBarcode(barcode: string): boolean {
  const digits = barcode.replace(/\D/g, "");
  // Eight-digit codes are a shop's own short codes, and 020 to 049 are in-store ranges.
  if (digits.length < 12) return false;
  const prefix = Number(digits.padStart(13, "0").slice(0, 3));
  return prefix <= 139 && !(prefix >= 20 && prefix <= 49);
}

/**
 * True when the name says the pack is a different kind of thing from its shelf, so it is
 * neither given swaps from that shelf nor offered as one. English names put the kind last
 * ("chicken salad sandwich"); imported names can put it anywhere, so any kind word counts.
 */
export function offShelfKind(name: string, shelf: Pick<SwapCategory, "name" | "slug" | "keywords">): boolean {
  const main = name.replace(/\b(?:with|in|flavou?red?|flavou?r)\b.*$/i, "");
  const text = ` ${normalise(main).trim().split(" ").map(stem).join(" ")} `;
  const vocabulary = ` ${normalise([shelf.name, shelf.slug.replace(/_/g, " "), ...shelf.keywords].join(" ")).trim().split(" ").map(stem).join(" ")} `;
  const found = KIND_WORDS
    .map((kind) => ({ kind, end: text.lastIndexOf(` ${kind} `) + kind.length }))
    .filter((k) => text.includes(` ${k.kind} `))
    .sort((a, b) => b.end - a.end || b.kind.length - a.kind.length);
  if (found.length === 0) return false;
  const onShelf = (kind: string) => vocabulary.includes(` ${kind} `);
  return looksImported(name) ? found.some((k) => !onShelf(k.kind)) : !onShelf(found[0]!.kind);
}

export type Rule = { metric: string; operator: string; threshold: number };

const METRIC: Record<string, keyof SwapProfile> = {
  sugar: "sugar",
  salt: "salt",
  saturated_fat: "saturatedFat",
  protein: "protein",
  fibre: "fibre",
  calories: "calories",
  artificial_sweetener_count: "sweetenerCount",
  additive_count: "additiveCount",
};

/** A candidate must not break the shelf's own rules, nor lose the shelf's purpose. */
export function passesRules(original: SwapProfile, candidate: SwapProfile, rules: Rule[], purpose: string | null) {
  for (const rule of rules) {
    const key = METRIC[rule.metric];
    if (!key) continue;
    const value = candidate[key];
    if (typeof value !== "number") continue;
    if (rule.operator === ">" && value > rule.threshold) return false;
    if (rule.operator === "<" && value < rule.threshold) return false;
  }
  if (purpose === "protein" && original.protein !== null) {
    if (candidate.protein === null || candidate.protein < original.protein * 0.8) return false;
  }
  return true;
}

export type Templates = Record<string, string>;

const fmt = (x: number) => (Math.abs(x) >= 10 ? Math.round(x).toString() : (Math.round(x * 10) / 10).toString());

/** Real, measured differences only, most meaningful first. */
export function reasonsFor(original: SwapProfile, candidate: SwapProfile, templates: Templates) {
  const out: { code: string; weight: number; text: string }[] = [];
  const add = (code: string, weight: number, x?: number) => {
    const template = templates[code];
    if (template) out.push({ code, weight, text: template.replace("{x}", x === undefined ? "" : fmt(x)) });
  };
  const drop = (a: number | null, b: number | null) => (a !== null && b !== null ? a - b : 0);

  const sugar = drop(original.sugar, candidate.sugar);
  if (sugar >= 2) add("lower_sugar", sugar * 2, sugar);
  const sat = drop(original.saturatedFat, candidate.saturatedFat);
  if (sat >= 1) add("lower_saturated_fat", sat * 3, sat);
  const salt = drop(original.salt, candidate.salt);
  if (salt >= 0.2) add("lower_salt", salt * 20, salt);
  const protein = -drop(original.protein, candidate.protein);
  if (protein >= 2) add("higher_protein", protein * 2, protein);
  const fibre = -drop(original.fibre, candidate.fibre);
  if (fibre >= 1.5) add("higher_fibre", fibre * 3, fibre);
  const kcal = drop(original.calories, candidate.calories);
  if (kcal >= 40) add("fewer_calories", kcal / 10, kcal);
  if (original.sweetenerCount > 0 && candidate.sweetenerCount === 0) add("no_sweeteners", 12);
  else if (original.sweetenerCount > candidate.sweetenerCount)
    add("fewer_sweeteners", 6, original.sweetenerCount - candidate.sweetenerCount);
  const additives = original.additiveCount - candidate.additiveCount;
  if (additives >= 2) add("fewer_additives", additives * 2, additives);
  const simpler = drop(original.ingredientCount, candidate.ingredientCount);
  if (simpler >= 4) add("simpler_ingredients", simpler, simpler);

  const ranked = out.sort((a, b) => b.weight - a.weight).slice(0, 3).map((r) => r.text);
  const headline = templates["higher_score"]?.replace("{x}", String(candidate.score - original.score));
  return [...(headline ? [headline] : []), ...ranked];
}

/** Disclose the tradeoff in the owner-reviewed mayonnaise pairing. */
export function reviewedSwapCautions(originalBarcode: string, candidateBarcode: string, original: SwapProfile, candidate: SwapProfile): string[] {
  if (originalBarcode !== HELLMANNS_MAYO_BARCODE || candidateBarcode !== BALLYMALOE_MAYO_BARCODE) return [];
  if (original.saturatedFat === null || candidate.saturatedFat === null) return [];
  const increase = candidate.saturatedFat - original.saturatedFat;
  return increase > 0 ? [`${fmt(increase)} g more saturated fat per 100 g`] : [];
}

export type Swap = {
  barcode: string;
  name: string;
  brand: string | null;
  imageUrl: string | null;
  score: number;
  band: string;
  gain: number;
  reasons: string[];
  cautions?: string[];
  /** Set only for a swap ranked for one shop: its own brand, or a product scored on its site. */
  inShop?: boolean;
  /** That product's page on the shop's site, when Sláinte has scored it there. */
  shopUrl?: string | null;
};
