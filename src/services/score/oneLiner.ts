/**
 * One-line verdicts. Every line is picked by an ordered rule list that reads
 * only values the scoring engine already produced for that exact product plus
 * the words printed on the product's own name and category. Nothing here is
 * estimated, invented or generated: the same product always gets the same line,
 * and when no rule fits with confidence the existing band verdict is used.
 */

import type { Product } from "@/services/products/types";
import type { CosmeticScoreResult } from "./cosmeticScore";
import {
  ALCOHOL_FREE_PATTERN,
  ALCOHOL_PATTERN,
  NUTRIENT_CUTOFFS,
  CRITICAL_VERDICT,
  bandFor,
} from "./thresholds";
import type { SláinteScoreResult } from "./types";

/** Everything the pack calls itself, lowercased, for the claim rules. */
function claimText(product: Product): string {
  return [
    product.name,
    product.brand ?? "",
    product.category ?? "",
    ...(product.nutriments.categoryTags ?? []),
    ...(product.nutriments.labels ?? []),
  ]
    .join(" ")
    .toLowerCase();
}

function ingredientCount(product: Product): number {
  if (!product.ingredientsText) return 0;
  return product.ingredientsText.split(/[,;]/).filter((part) => part.trim().length > 1).length;
}

interface Facts {
  text: string;
  /** Chocolate or cocoa genuinely declared on the pack or in the ingredients. */
  chocolate: boolean;
  sugars: number | undefined;
  satFat: number | undefined;
  salt: number | undefined;
  fibre: number | undefined;
  protein: number | undefined;
  additives: number;
  sweeteners: number;
  nova: number | undefined;
  ingredients: number;
  score: number;
  critical: boolean;
}

function factsFor(product: Product, score: SláinteScoreResult): Facts {
  const n = product.nutriments;
  const text = claimText(product);
  return {
    text,
    chocolate: /chocolate|cocoa|cacao/i.test(`${text} ${product.ingredientsText ?? ""}`),
    sugars: n.sugars100g,
    satFat: n.saturatedFat100g,
    salt: n.salt100g,
    fibre: n.fibre100g,
    protein: n.protein100g,
    additives: score.additives.length,
    sweeteners: score.sweetenerCount,
    nova: product.novaGroup,
    ingredients: ingredientCount(product),
    score: score.score,
    critical: score.criticalFlag,
  };
}

const at = (value: number | undefined, min: number): boolean =>
  typeof value === "number" && value >= min;
const under = (value: number | undefined, max: number): boolean =>
  typeof value === "number" && value < max;

const { sugarsHigh, sugarsLow, saltHigh, fibreGood } = NUTRIENT_CUTOFFS;
/** Drinks carry their sugar in a larger serving, so the bar sits lower. */
const DRINK_SUGARS_HIGH = 9;

interface Rule {
  when: (f: Facts) => boolean;
  line: (f: Facts) => string;
}

/**
 * Claim versus reality. Each rule needs the claim word on the pack itself and
 * the contradicting figure over a cutoff the scoring engine already uses.
 */
const CLAIM_RULES: Rule[] = [
  {
    when: (f) => !ALCOHOL_FREE_PATTERN.test(f.text) && ALCOHOL_PATTERN.test(f.text),
    line: () => "Alcohol is the whole health story here.",
  },
  {
    when: (f) =>
      f.score < 75 &&
      /flapjack|oat bar|oat slice|oaty bar|\bflahavan.*bar/.test(f.text) &&
      (at(f.sugars, sugarsHigh) || at(f.satFat, 5)),
    line: (f) =>
      /irish|flahavan|odlums|kelkin/.test(f.text)
        ? "Proper Irish oats, but loaded with more sugar and fat than a standard biscuit."
        : "Proper oats, but loaded with more sugar and fat than a standard biscuit.",
  },
  {
    when: (f) =>
      f.score < 75 &&
      /\bpuff|skips|mighty munch|rancheros|wotsits|monster munch|hula hoops|quavers|frazzles|corn snack|maize snack|extruded|cheese curls/.test(
        f.text,
      ),
    line: () => "Fun to eat, but there's not much real food left after all that processing.",
  },
  {
    when: (f) =>
      f.score < 75 &&
      /crisps|\btayto\b|potato chips|keogh|o'donnell|king crisps|walkers/.test(f.text) &&
      !/popcorn/.test(f.text),
    line: () => "Tastes great and hits the spot, but it's a salty processed spud at the end of the day.",
  },
  {
    when: (f) =>
      /protein/.test(f.text) && at(f.sugars, sugarsHigh) && /\bbar\b/.test(f.text) && f.chocolate,
    line: () => "A chocolate bar in protein clothing.",
  },
  {
    when: (f) => /protein/.test(f.text) && f.score < 60 && f.sweeteners >= 2,
    line: () => "Protein on the label, sweeteners doing the heavy lifting.",
  },
  {
    when: (f) => /protein/.test(f.text) && f.score < 60 && f.additives >= 5,
    line: (f) => `Plenty of protein, but ${f.additives} additives say it was built in a lab, not a kitchen.`,
  },
  {
    when: (f) => /protein/.test(f.text) && at(f.sugars, sugarsHigh),
    line: () => "Protein on the front, dessert-level sugar on the back.",
  },
  {
    when: (f) =>
      /sugar ?free|no added sugar|zero sugar|sugarfree|\bzero\b|\bdiet\b/.test(f.text) &&
      f.sweeteners > 0,
    line: () => "The sugar left, the sweeteners moved in.",
  },
  {
    when: (f) =>
      /\blight\b|low fat|reduced fat|fat free|\bslim/.test(f.text) && at(f.sugars, sugarsHigh),
    line: () => "Fat came out, sugar went in.",
  },
  {
    when: (f) =>
      /natural|no nasties|nothing artificial|\bpure\b|\bhonest\b|clean label/.test(f.text) &&
      f.additives >= 3,
    line: () => "Natural on the front, a lab list on the back.",
  },
  {
    when: (f) =>
      /\bkids?\b|junior|children|toddler|\bmini(?:s)?\b/.test(f.text) && at(f.sugars, sugarsHigh),
    line: () => "Sold for children, sweetened like a dessert.",
  },
  {
    when: (f) =>
      /juice|smoothie|fruit drink|nectar|cordial|squash/.test(f.text) &&
      at(f.sugars, DRINK_SUGARS_HIGH) &&
      under(f.fibre, 2),
    line: () => "Fruit without the fruit's brakes.",
  },
  {
    when: (f) =>
      /wholegrain|wholemeal|granola|muesli|\boats?\b|cereal|porridge|breakfast/.test(f.text) &&
      at(f.sugars, sugarsHigh),
    line: () => "Breakfast with a dessert's sugar load.",
  },
  {
    when: (f) =>
      /yog(?:h)?urt|\bskyr\b|fromage frais/.test(f.text) && at(f.sugars, sugarsHigh),
    line: () => "Yogurt with the sugar of a pudding.",
  },
  {
    when: (f) =>
      /baked beans|\bsoup\b|tinned vegetable|canned vegetable|pickle|\bolives\b|sauerkraut/.test(
        f.text,
      ) &&
      !/spread|margarine|\boil\b|dressing|cheese|butter|bouillon|stock|gravy/.test(f.text) &&
      at(f.salt, saltHigh),
    line: () => "Vegetables carrying a salt load.",
  },
  {
    when: (f) =>
      /health|wellness|wellbeing|balance|goodness|nutri|vital|super ?food/.test(f.text) &&
      f.score < 50,
    line: () => "Wellness wording, weak numbers.",
  },
  {
    when: (f) => /energy|boost|sport|isotonic|recovery/.test(f.text) && at(f.sugars, DRINK_SUGARS_HIGH),
    line: () => "Sold as fuel, built on sugar.",
  },
];

/** One number, or one ingredient, decides the score. */
const DRIVER_RULES: Rule[] = [
  {
    when: (f) => f.critical,
    line: () => "One high-concern ingredient decides this whole score.",
  },
  {
    when: (f) => f.sweeteners >= 2,
    line: () => "Built on sweeteners rather than food.",
  },
  {
    when: (f) => at(f.salt, saltHigh * 2),
    line: () => "Salt is the whole story here.",
  },
  {
    when: (f) => at(f.sugars, sugarsHigh * 2),
    line: () => "Sugar is doing all the damage.",
  },
  {
    when: (f) => at(f.satFat, 10),
    line: () => "Saturated fat is what pulls this down.",
  },
  {
    when: (f) => f.additives >= 5 && f.score < 50,
    line: (f) => `${f.additives} additives on one short label.`,
  },
  {
    when: (f) => f.nova === 4 && f.score < 50,
    line: () => "Heavily processed, however the front of the pack reads.",
  },
  {
    when: (f) => at(f.salt, saltHigh),
    line: () => "Salt is the main thing holding this back.",
  },
  {
    when: (f) => at(f.sugars, sugarsHigh),
    line: () => "Sugar is the main thing holding this back.",
  },
  {
    when: (f) => at(f.satFat, 5),
    line: () => "Saturated fat is the main thing holding this back.",
  },
];

/** Nothing to warn about, so the line says what is actually good. */
const GOOD_RULES: Rule[] = [
  {
    when: (f) => f.ingredients > 0 && f.ingredients <= 5 && f.additives === 0,
    line: () => "Short list, real food, nothing hiding.",
  },
  {
    when: (f) => at(f.fibre, fibreGood) && under(f.sugars, sugarsLow),
    line: () => "High in fibre and low in everything that counts against it.",
  },
  {
    when: (f) => at(f.protein, 10) && under(f.sugars, sugarsLow) && under(f.satFat, 1.5),
    line: () => "Real protein, without the sugar.",
  },
  {
    when: (f) => f.additives === 0,
    line: () => "Nothing on this label needs a second look.",
  },
];

/** Neither a warning nor a standout, so the line states the plain profile. */
const MILD_RULES: Rule[] = [
  {
    when: (f) => under(f.sugars, sugarsLow) && under(f.salt, 0.3) && under(f.satFat, 1.5),
    line: () => "Low in sugar, salt and saturated fat.",
  },
  {
    when: (f) => at(f.fibre, 3) && under(f.sugars, sugarsHigh),
    line: () => "Decent fibre, and nothing here stands out as a problem.",
  },
  {
    when: (f) => f.additives <= 1 && f.ingredients > 0 && f.ingredients <= 8,
    line: () => "A simple label with little to flag.",
  },
  {
    when: (f) => f.additives >= 2 && f.additives <= 4,
    line: (f) => `${f.additives} additives, and nothing worse than that.`,
  },
  {
    when: (f) => at(f.protein, 10),
    line: () => "Good protein, with the rest sitting mid-table.",
  },
];

/** The headline sentence for a food or drink product. */
export function productOneLiner(product: Product, score: SláinteScoreResult): string {
  const facts = factsFor(product, score);
  const tier = bandFor(score.score);

  for (const rule of CLAIM_RULES) {
    if (rule.when(facts)) return rule.line(facts);
  }

  if (score.score < 75) {
    for (const rule of DRIVER_RULES) {
      if (rule.when(facts)) return rule.line(facts);
    }
  } else {
    for (const rule of GOOD_RULES) {
      if (rule.when(facts)) return rule.line(facts);
    }
  }

  for (const rule of MILD_RULES) {
    if (rule.when(facts)) return rule.line(facts);
  }

  return score.criticalFlag ? CRITICAL_VERDICT : tier.verdict;
}

/** The reference name of a finding, only when it is clean enough to print. */
function findingName(entry: { known: boolean; group?: string | undefined } | undefined) {
  if (!entry?.known) return null;
  const group = entry.group?.trim();
  if (!group || group.length > 30 || group.split(/\s+/).length > 4) return null;
  return group;
}

/** The headline sentence for a personal-care or cleaning product. */
export function cosmeticOneLiner(
  result: CosmeticScoreResult,
  household: boolean,
  fallback: string,
): string {
  const { counts, unratedCount, ingredients } = result;
  const worst = ingredients.find((entry) => entry.known && entry.concern === "high");
  const worstName = findingName(worst);
  const total = ingredients.length;

  if (counts.high >= 2) {
    return household
      ? `${counts.high} harsh ingredients on one label.`
      : `${counts.high} ingredients here carry a high-risk flag.`;
  }

  if (worst) {
    return worstName
      ? `${worstName} is what caps this score.`
      : "One high-risk ingredient caps this score.";
  }

  if (counts.moderate >= 3) {
    return household
      ? "No single harsh ingredient, but plenty worth handling with care."
      : "No single bad actor, just a lot of ingredients worth watching.";
  }

  if (counts.moderate > 0) {
    const note = ingredients.find((entry) => entry.known && entry.concern === "moderate");
    const noteName = findingName(note);
    return noteName
      ? `${noteName} is the main thing to note.`
      : "One ingredient here is worth watching.";
  }

  if (total > 0 && total <= 8 && unratedCount === 0) {
    return "A short, mild list.";
  }

  if (counts.high === 0 && counts.moderate === 0 && total > 0) {
    return "Nothing on this label needs a second look.";
  }

  return fallback;
}

/** Pure wheat, barley, rye or spelt on the label, and no gluten-free claim. */
function glutenGrain(product: Product): string | null {
  const text = `${product.name} ${product.ingredientsText ?? ""} ${(product.nutriments.labels ?? []).join(" ")}`.toLowerCase();
  if (/gluten[- ]?free|sans gluten/.test(text)) return null;
  const match = (product.ingredientsText ?? "").toLowerCase().match(/\b(wheat|barley|rye|spelt)\b/);
  return match?.[1] ?? null;
}

/**
 * Food headline with an allergy note on top: a well-scoring product built on
 * a gluten grain says so in the same breath, because the score stays universal.
 */
export function foodHeadline(product: Product, score: SláinteScoreResult): string {
  const grain = glutenGrain(product);
  if (grain && score.score >= 70) {
    return `Grand for most of us, but it's ${grain} through and through, so steer clear if you're coeliac.`;
  }
  return productOneLiner(product, score);
}

/** The headline sentence for a supplement, in plain words. */
export function supplementOneLiner(result: CosmeticScoreResult): string {
  const { counts, ingredients } = result;
  const worst = ingredients.find((entry) => entry.known && entry.concern === "high");
  const worstName = findingName(worst) ?? worst?.displayName;
  const fillers = counts.low;

  if (counts.high >= 2) return `${counts.high} ingredients in here we'd rather not swallow daily.`;
  if (worst) return `The vitamins are fine. The ${worstName?.toLowerCase()} is the problem.`;
  if (counts.moderate >= 2) return "The vitamins are fine, but there's a fair bit of padding riding along with them.";
  if (fillers >= 6) return `The vitamins are fine, but there are ${fillers} fillers and binders padding out the pill.`;
  if (counts.moderate === 1) {
    const note = ingredients.find((entry) => entry.known && entry.concern === "moderate");
    const name = findingName(note);
    return name ? `Decent pill, with ${name.toLowerCase()} the only thing worth a look.` : "Decent pill, with one ingredient worth a look.";
  }
  if (fillers >= 3) return "Good stuff inside, with a few fillers to hold it together.";
  return "Does what it says, without padding.";
}
