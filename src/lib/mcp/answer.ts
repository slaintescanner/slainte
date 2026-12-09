/**
 * The default Markdown answer assistants show for one product. Display only:
 * it reads the score already calculated and never changes it.
 */
import type { Product } from "@/services/products/types";
import { additiveByCode, additivesFromIngredients } from "@/services/score/additives";
import { buildMacroStrip, defaultServingSize, formatGrams } from "@/services/score/macros";
import { parseServingGrams } from "@/services/score/nutrientPanel";
import { SITE_ORIGIN } from "./scoreCard";

export interface AnswerScore {
  score: number;
  band: string;
  summary: string | null;
}

/** Ingredients that are mostly numbers or units were pasted from the nutrition panel. */
export function ingredientsReadable(text?: string | null): boolean {
  if (!text) return false;
  const letters = (text.match(/[a-zà-ÿ]{3,}/gi) ?? []).filter((w) => !/^(kcal|kj)$/i.test(w));
  return letters.length >= 1 && letters.join("").length >= 6;
}

function additivesLine(product: Product): string {
  if (!ingredientsReadable(product.ingredientsText)) return " · Ingredients unavailable to verify.";
  const codes = [...new Set([...(product.additives ?? []), ...additivesFromIngredients(product.ingredientsText)])];
  const items = codes
    .map((code) => {
      const record = additiveByCode(code);
      if (!record) return null;
      const name = record.name.split(";")[0]!.trim();
      const role = record.functionalClass.replace(/_/g, " ").toLowerCase();
      return `- ${name} (${record.code}), ${role}`;
    })
    .filter((x): x is string => x !== null);
  return items.length ? "\n" + items.join("\n") : " · No additives listed.";
}

const PALM = /\bpalm(?:\s*kernel)?\s*(?:oil|fat)\b|\bvegetable\s+(?:oil|fat)s?\s*\([^)]*\bpalm\b|\bpaim fat\b/i;
const REFINED = /^(?:sugar|glucose(?:[- ]fructose)? syrup|glucose|dextrose|syrup|invert sugar)$/i;

/** One short, critical verdict built from the label: biggest problems first. */
export function bottomLine(product: Product): string {
  const text = product.ingredientsText ?? "";
  const n = product.nutriments;
  const first = (text.split(/[,;(]/)[0] ?? "").replace(/^\s*ingredients?\s*:/i, "").trim().toLowerCase();
  const problems: string[] = [];
  if (REFINED.test(first) && (n.sugars100g ?? 0) >= 22.5) problems.push(`sugar is the main ingredient (${Math.round(n.sugars100g!)} g per 100 g)`);
  else if ((n.sugars100g ?? 0) >= 22.5) problems.push(`it is ${Math.round(n.sugars100g!)}% sugar`);
  if (PALM.test(text)) problems.push("it uses palm fat, a cheap refined fat high in saturated fat used in place of real cocoa butter or dairy");
  if ((n.salt100g ?? 0) >= 1.5) problems.push(`salt is high at ${n.salt100g} g per 100 g`);
  if (!problems.length && (n.saturatedFat100g ?? 0) >= 5) problems.push(`it carries ${n.saturatedFat100g} g of saturated fat per 100 g`);
  if (problems.length) {
    const joined = problems.length === 1 ? problems[0]! : `${problems.slice(0, -1).join(", ")} and ${problems.at(-1)}`;
    return `${(n.sugars100g ?? 0) >= 22.5 ? "A treat, not a snack" : "Worth limiting"}: ${joined}.`;
  }
  if ((n.fibre100g ?? 0) >= 6 || (n.protein100g ?? 0) >= 10) return "A solid choice: real protein or fibre, without heavy sugar, salt or saturated fat.";
  return "Nothing major to worry about on this label.";
}

export function productAnswerMarkdown(
  product: Product,
  score: AnswerScore,
  options: { productUrl?: boolean | undefined } = {},
): string {
  const title = [product.brand, product.name].filter(Boolean).join(" ").trim() || "Product";

  const servingText = product.nutriments.servingSize ?? defaultServingSize(product);
  const grams = parseServingGrams(servingText);
  const macros = buildMacroStrip(product.nutriments, grams);
  const per = grams === undefined ? "Macros per 100 g" : `Macros per serving · ${servingText && /\d/.test(servingText) && !/^\s*\d+(?:[.,]\d+)?\s*g\s*$/i.test(servingText) ? `${servingText.trim()}${/\bg\b/.test(servingText) ? "" : ` (${formatGrams(grams)})`}` : formatGrams(grams)}`;
  const column = grams === undefined ? "Per 100 g" : "Per serving";

  const lines = [
    `### ${title}`,
    "",
    `**Sláinte Score · ${score.score}/100 (${score.band})**  `,
    "",
  ];
  if (options.productUrl && /^\d{6,14}$/.test(product.barcode)) {
    lines.push(`*[Full breakdown on Sláinte →](${SITE_ORIGIN}/product/${product.barcode})*`, "");
  }
  lines.push(
    `**${per}**`,
    "",
    `| Macro | ${column} |`,
    "|---|---:|",
    ...macros.map((m) => `| ${m.label} | ${m.value ?? "Not listed"} |`),
    "",
    `**Additives**${additivesLine(product)}`,
    "",
    `**Bottom line** · ${bottomLine(product)}`,
  );
  return lines.join("\n");
}
