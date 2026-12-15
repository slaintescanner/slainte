import type { Product } from "@/services/products/types";
import type { CosmeticScoreResult } from "./cosmeticScore";
import type { CosmeticIngredientEntry } from "./cosmeticIngredients";

/**
 * Plain-language summary for personal care and household labels: what the
 * product is, what it is mostly made of, and which ingredients shaped the
 * score. Display only, written from the product's name and its own label;
 * never claims results, safety or suitability for a skin type.
 */

const PRODUCT_TYPES: Array<[RegExp, string | ((text: string) => string)]> = [
  [/shampoo/, "A shampoo for washing your hair and scalp."],
  [/conditioner/, "A conditioner you use after shampoo to make hair softer and easier to brush."],
  [/deodorant|antiperspirant|anti-perspirant/, "A deodorant for under your arms."],
  [/toothpaste/, "A toothpaste for brushing your teeth."],
  [/mouthwash/, "A mouthwash you rinse with after brushing."],
  [/\bspf\b|sun ?(cream|screen|lotion|spray|block)|suncare/, "A sun cream you put on to protect your skin from the sun."],
  [/lip ?balm|lip ?care/, "A lip balm you rub on to stop your lips drying out."],
  [/hand (cream|lotion|balm)/, "A hand cream you rub in to keep dry hands soft."],
  [/serum/, "A serum, a light liquid you put on your face before moisturiser."],
  [/scrub|exfoliat/, "A scrub with tiny grains that rub away dry, flaky skin when you wash."],
  [/shower|body wash/, "A body wash for the shower."],
  [/hand ?wash|soap/, "A soap for washing your hands."],
  [/face wash|cleanser|micellar/, "A face wash for cleaning your skin and taking off make-up."],
  [/body (lotion|milk|butter)/, "A body lotion you rub in after a shower to keep your skin soft."],
  [/body oil|\boil\b/, "An oil you rub into your skin to keep it soft."],
  [
    /moisturi[sz]er|moisturi[sz]ing|face cream|day cream|night cream|\bcream\b|lotion/,
    (text) => /\brich\b|thick|intensive|replenish/.test(text)
      ? "A rich moisturiser, a thick cream you rub into your skin to keep it soft and stop it drying out."
      : "A moisturiser, a cream you rub into your skin to keep it soft and stop it drying out.",
  ],
  [/washing up|dishwash|laundry|detergent|bleach|cleaner|surface spray|fabric/, "A cleaning product for around the home."],
];

/** Common label names written the way people say them. */
const PLAIN_NAMES: Array<[RegExp, string]> = [
  [/^(aqua|water|eau)\b/i, "water"],
  [/^glycer(in|ine|ol)$/i, "glycerin"],
  [/^niacinamide$/i, "vitamin B3"],
  [/^(d-)?panthenol$/i, "vitamin B5"],
  [/^tocopher/i, "vitamin E"],
  [/^(ascorbic acid|sodium ascorbyl phosphate|ascorbyl)/i, "vitamin C"],
  [/^(paraffinum liquidum|mineral oil)$/i, "mineral oil"],
  [/^(butyrospermum parkii|shea)/i, "shea butter"],
  [/^aloe/i, "aloe vera"],
  [/^(sodium )?hyaluron/i, "hyaluronic acid"],
];

function plainName(name: string): string {
  for (const [pattern, plain] of PLAIN_NAMES) if (pattern.test(name.trim())) return plain;
  return name.trim().toLowerCase();
}

function joinList(items: string[]): string {
  if (items.length <= 1) return items[0] ?? "";
  return `${items.slice(0, -1).join(", ")} and ${items.at(-1)}`;
}

const NUMBER_WORDS = ["no", "one", "two", "three", "four", "five", "six", "seven", "eight", "nine", "ten"];
function countWord(count: number): string {
  return NUMBER_WORDS[count] ?? String(count);
}

/** A short "what it does" tag for a flagged ingredient, when its role is plain. */
function roleTag(entry: CosmeticIngredientEntry): string | null {
  const role = (entry.role ?? "").toLowerCase();
  if (/uv/.test(role)) return "a sun filter";
  if (/antioxidant/.test(role)) return "an antioxidant that keeps it fresh";
  if (/preservative/.test(role)) return "a preservative";
  if (/fragrance|perfume|scent/.test(role)) return "a scent";
  if (/colour|color|dye/.test(role)) return "a colour";
  if (/cleansing|surfactant|foam/.test(role)) return "makes it foam";
  return null;
}

function describeFlagged(entry: CosmeticIngredientEntry): string {
  const tag = roleTag(entry);
  const raw = entry.displayName.trim();
  const name = /^[a-z]{2,4}$/i.test(raw) ? raw.toUpperCase() : raw.toLowerCase();
  return tag ? `${name} (${tag})` : name;
}

export function productTypeSentence(product: Product): string | null {
  const text = `${product.name} ${product.category ?? ""}`.toLowerCase();
  for (const [pattern, sentence] of PRODUCT_TYPES) {
    if (pattern.test(text)) return typeof sentence === "function" ? sentence(text) : sentence;
  }
  return null;
}

export function plainCosmeticSummary(product: Product, result: CosmeticScoreResult): string | null {
  const items = result.ingredients;
  if (items.length === 0) return null;
  const parts: string[] = [];

  const type = productTypeSentence(product);
  if (type) parts.push(type);

  const main = [...new Set(items.slice(0, 2).map((item) => plainName(item.displayName)))];
  const glycerinNote = main.includes("glycerin")
    ? main.length > 1 && main.at(-1) === "glycerin" ? ", which helps your skin hold on to water" : ". Glycerin helps your skin hold on to water"
    : "";
  parts.push(`It is mostly ${joinList(main)}${glycerinNote}.`);

  const extras: string[] = [];
  const isSun = type?.startsWith("A sun cream") ?? false;
  if (!isSun && items.some((item) => /uv/i.test(item.role ?? ""))) extras.push("sun filters");
  const vitamins = [...new Set(items.map((item) => plainName(item.displayName)).filter((name) => name.startsWith("vitamin ")))]
    .map((name) => name.replace("vitamin ", ""));
  if (vitamins.length) extras.push(`vitamin${vitamins.length > 1 ? "s" : ""} ${joinList(vitamins)}`);
  if (extras.length) parts.push(`It also has ${joinList(extras)} in it.`);

  const high = items.filter((item) => item.known && item.concern === "high");
  const moderate = items.filter((item) => item.known && item.concern === "moderate");
  if (high.length > 0) {
    const named = joinList(high.slice(0, 3).map(describeFlagged));
    parts.push(high.length === 1
      ? `The score is held down by one ingredient we flag: ${named}. You can see why below.`
      : `The score is held down by ${countWord(high.length)} ingredients we flag: ${named}. You can see why below.`);
  } else if (moderate.length > 0) {
    parts.push(`Nothing in it is high risk. ${moderate.length === 1 ? "The one" : "The ones"} worth knowing about: ${joinList(moderate.slice(0, 3).map(describeFlagged))}.`);
  } else {
    parts.push("Nothing in it is flagged, but your own skin still has the final say.");
  }
  return parts.join(" ");
}
