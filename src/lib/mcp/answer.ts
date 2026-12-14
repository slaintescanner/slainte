import { isCosmeticProduct } from "@/services/score/cosmeticScore";
import { isSupplementProduct } from "@/services/score/supplementScore";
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

/** Display-only explanation: declared figures plus why the main concerns matter. */
export function bottomLine(product: Product): string {
  const text = product.ingredientsText ?? "";
  const n = product.nutriments;
  const grams = parseServingGrams(n.servingSize);
  const factor = grams === undefined ? 1 : grams / 100;
  const amount = (value: number) => `${Number((value * factor).toFixed(1))} g`;
  const basis = grams === undefined ? "Per 100 g" : `Each ${Number(grams.toFixed(1))} g serving`;
  const first = (text.replace(/<[^>]*>/g, "").split(/[,;(]/)[0] ?? "").replace(/^\s*ingredients?\s*:/i, "").trim().toLowerCase();
  const hasPalm = ingredientsReadable(text) && PALM.test(text);
  const highSugar = (n.sugars100g ?? 0) >= 22.5;
  const highSaturates = (n.saturatedFat100g ?? 0) >= 5;
  const highSalt = (n.salt100g ?? 0) >= 1.5;
  const facts: string[] = [];
  const reasons: string[] = [];
  if (highSugar) {
    facts.push(`${amount(n.sugars100g!)} of sugar`);
    reasons.push(REFINED.test(first)
      ? "frequent sugary snacks increase tooth-decay risk"
      : "frequent sugary foods can increase tooth-decay risk");
  }
  if (highSaturates) {
    facts.push(`${amount(n.saturatedFat100g!)} of saturated fat`);
    reasons.push("too much saturated fat can raise LDL cholesterol");
  }
  if (highSalt && facts.length < 2) {
    facts.push(`${amount(n.salt100g!)} of salt`);
    reasons.push("too much salt can raise blood pressure");
  }
  if (facts.length) {
    const palm = hasPalm ? ", with palm fat among the ingredients" : "";
    return `${basis} has ${facts.join(" and ")}${palm}; ${reasons.join(", and ")}.`;
  }
  if (hasPalm) return "It contains palm fat, which adds saturated fat; too much saturated fat can raise LDL cholesterol, so keep an eye on portions.";
  if (!ingredientsReadable(text)) return "The ingredients are unavailable to verify, so the nutrition figures alone cannot give the full picture.";
  if ((n.fibre100g ?? 0) >= 6) return `${basis} provides ${amount(n.fibre100g!)} of fibre, which supports digestion and helps make it more filling.`;
  if ((n.protein100g ?? 0) >= 10) return `${basis} provides ${amount(n.protein100g!)} of protein, which supports muscle maintenance, but the rest of your diet still matters.`;
  return "The declared figures do not show high sugar, salt or saturated fat, but that alone does not make it a nutritious choice.";
}

export function productAnswerMarkdown(
  product: Product,
  score: AnswerScore,
  options: { productUrl?: boolean | undefined; estimated?: boolean | undefined } = {},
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
    options.estimated
      ? `**Sláinte Score · Estimated ~${score.score}/100 (${score.band})**  `
      : `**Sláinte Score · ${score.score}/100 (${score.band})**  `,
    "",
  ];
  if (options.estimated) {
    lines.push("*(Estimated from website ingredients and macros; back label needed for a verified score)*", "");
  }
  if (options.productUrl && /^\d{6,14}$/.test(product.barcode)) {
    lines.push(`*[Full breakdown on Sláinte →](${SITE_ORIGIN}/product/${product.barcode})*`, "");
  }
  if (isCosmeticProduct(product) || isSupplementProduct(product)) {
    // Skincare and supplements: no nutrition panel, so no macro table or food additive line.
    lines.push(`**Bottom line** · ${score.summary ?? "Scored from the full ingredient list."}`);
    return lines.join("\n");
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

export interface AnswerAlternative {
  barcode: string; name: string; brand: string | null; score: number; band: string;
  reasons: string[]; cautions: string[];
}

/** "Better alternatives" block appended under a product answer; empty when none. */
export function alternativesMarkdown(alts: AnswerAlternative[]): string {
  if (alts.length === 0) return "";
  const rows = alts.slice(0, 3).map((a, i) => {
    const title = [a.brand, a.name].filter(Boolean).join(" ").trim();
    const why = [...a.reasons, ...a.cautions].join("; ");
    return `${i + 1}. **[${title}](${SITE_ORIGIN}/product/${a.barcode})** · ${a.score}/100 (${a.band})${why ? `  \n   ${why}` : ""}`;
  });
  return ["", "**Better alternatives**", "", ...rows].join("\n");
}

/** Fetches the public swaps for a barcode; any failure just means no alternatives. */
export async function fetchAlternatives(barcode: string, signal?: AbortSignal): Promise<AnswerAlternative[]> {
  try {
    const res = await fetch(`${SITE_ORIGIN}/api/public/swaps/${barcode}`, { signal: signal ?? AbortSignal.timeout(8000) });
    if (!res.ok) return [];
    const body = (await res.json()) as { swaps?: AnswerAlternative[] };
    return Array.isArray(body.swaps) ? body.swaps.slice(0, 3) : [];
  } catch {
    return [];
  }
}
