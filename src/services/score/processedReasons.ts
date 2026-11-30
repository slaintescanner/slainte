import type { Product } from "@/services/products/types";
import type { IngredientAssessment } from "./types";
import type { IndustrialIngredient } from "./industrialIngredients";

/**
 * Counts every ingredient on a label, opening sub-lists such as
 * "Forest Fruits (Blackberry, Strawberry)" or "Sweeteners (Acesulfame K, Sucralose)"
 * so a group name is replaced by what it contains. Percentages are ignored.
 */
export function countLabelIngredients(text: string | undefined): number {
  if (!text) return 0;
  const clean = text.replace(/\(\s*[\d.,]+\s*%\s*\)/g, "").replace(/\.\s*$/, "");
  return countList(clean);
}

function splitTop(text: string): string[] {
  const parts: string[] = [];
  let depth = 0;
  let current = "";
  for (const ch of text) {
    if (ch === "(" || ch === "[") depth += 1;
    if (ch === ")" || ch === "]") depth = Math.max(0, depth - 1);
    if ((ch === "," || ch === ";") && depth === 0) {
      parts.push(current);
      current = "";
    } else current += ch;
  }
  parts.push(current);
  return parts.map((part) => part.trim()).filter((part) => part.length > 1);
}

function countList(text: string): number {
  return splitTop(text).reduce((sum, item) => {
    const open = item.indexOf("(");
    const close = item.lastIndexOf(")");
    if (open > 0 && close > open) {
      const inner = item.slice(open + 1, close);
      // "Quark (Milk)" is one ingredient with an allergen note; a list inside counts each item.
      if (/[,;]/.test(inner)) return sum + countList(inner);
    }
    return sum + 1;
  }, 0);
}

const plainName = (item: IngredientAssessment) =>
  item.normalizedName.replace(/^E\d+[a-z]?\s+/i, "").trim();

function joinNames(names: string[]): string {
  if (names.length <= 1) return names[0] ?? "";
  return `${names.slice(0, -1).join(", ")} and ${names[names.length - 1]}`;
}

/**
 * The "Why this score is poor" lines for a processed yogurt capped for two
 * artificial sweeteners. Every line reads from the label itself, and no line
 * praises the product, so the card never argues with its own heading.
 */
export function processedYogurtReasons(
  product: Product,
  score: number,
  band: string,
  additives: IngredientAssessment[],
  sweetenerCodes: string[],
  industrial: IndustrialIngredient[],
): string[] {
  const lines = [
    `Capped at ${score} ${band} for heavy processing and ${sweetenerCodes.length} artificial sweeteners.`,
  ];

  const count = countLabelIngredients(product.ingredientsText);
  const texturisers: string[] = [];
  for (const item of industrial) {
    if (item.key === "modifiedStarch" || item.key === "starch" || item.key === "dextrin") {
      texturisers.push(item.label.toLowerCase());
    }
  }
  for (const item of additives) {
    if (/thickener|stabili[sz]er|gelling|emulsifier/i.test(item.functionalClass ?? "")) {
      texturisers.push(plainName(item).toLowerCase().replace(/s$/, ""));
    }
  }
  if (count > 0) {
    const kind = /\bpouch\b/i.test(product.name) ? "a yogurt pouch" : "a yogurt";
    const bulk = texturisers.slice(0, 2);
    lines.push(
      bulk.length > 0
        ? `${count} ingredients in ${kind}, bulked with ${joinNames(bulk)}.`
        : `${count} ingredients in ${kind}.`,
    );
  }

  const sugars = product.nutriments.sugars100g;
  const sweetenerNames = additives
    .filter((item) => sweetenerCodes.includes(item.ingredient.toUpperCase()))
    .map(plainName);
  if (sugars !== undefined && sugars <= 5 && sweetenerNames.length > 0) {
    lines.push(`Low sugar (${Math.round(sugars * 10) / 10}g) is simulated with ${joinNames(sweetenerNames)}.`);
  }

  const protein = product.nutriments.protein100g;
  if (protein !== undefined && protein >= 8) {
    const serving = product.nutriments.servingSize?.match(/^\s*1\s+([a-z]+)\s*\(\s*([\d.]+)\s*g\s*\)/i);
    const grams = serving ? Number(serving[2]) : NaN;
    const amount =
      serving && Number.isFinite(grams) && grams > 0
        ? `${Math.round((protein * grams) / 100)}g of protein per ${serving[1]!.toLowerCase()}`
        : `${Math.round(protein * 10) / 10}g of protein per 100g`;
    lines.push(`${amount} does not disguise an engineered recipe.`);
  }
  return lines;
}
