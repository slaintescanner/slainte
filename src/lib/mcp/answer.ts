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
  if (!ingredientsReadable(product.ingredientsText)) return "Ingredients unavailable to verify.";
  const codes = [...new Set([...(product.additives ?? []), ...additivesFromIngredients(product.ingredientsText)])];
  const items = codes
    .map((code) => {
      const record = additiveByCode(code);
      if (!record) return null;
      const name = record.name.split(";")[0]!.trim();
      const role = record.functionalClass.replace(/_/g, " ").toLowerCase();
      return `${name} (${record.code}), used as ${/^[aeiou]/.test(role) ? "an" : "a"} ${role}`;
    })
    .filter((x): x is string => x !== null);
  return items.length ? items.join("; ") + "." : "No additives listed.";
}

function bottomLine(summary: string | null): string {
  if (!summary) return "Scored from the pack's own nutrition panel and ingredients.";
  const s = summary.split(/(?<=[.!?])\s+/)[0]!.trim();
  return /[.!?]$/.test(s) ? s : `${s}.`;
}

export function productAnswerMarkdown(
  product: Product,
  score: AnswerScore,
  options: { productUrl?: boolean | undefined } = {},
): string {
  const title = [product.brand, product.name].filter(Boolean).join(" ").trim() || "Product";
  const warnings: string[] = [...(product.dataWarnings ?? [])];
  if (product.ingredientsText && !ingredientsReadable(product.ingredientsText)) {
    warnings.push("catalogue ingredients look garbled, score may be off");
  }
  const flag = warnings.length ? ` · ⚠️ ${warnings.join("; ")}` : "";

  const servingText = product.nutriments.servingSize ?? defaultServingSize(product);
  const grams = parseServingGrams(servingText);
  const macros = buildMacroStrip(product.nutriments, grams);
  const per = grams === undefined ? "Macros per 100 g" : `Macros per serving · ${servingText && /\d/.test(servingText) && !/^\s*\d+(?:[.,]\d+)?\s*g\s*$/i.test(servingText) ? `${servingText.trim()}${/\bg\b/.test(servingText) ? "" : ` (${formatGrams(grams)})`}` : formatGrams(grams)}`;
  const column = grams === undefined ? "Per 100 g" : "Per serving";

  const lines = [
    `### ${title}`,
    "",
    `**Sláinte Score · ${score.score}/100 (${score.band})**${flag}  `,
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
    `**Additives** · ${additivesLine(product)}`,
    "",
    `**Bottom line** · ${bottomLine(score.summary)}`,
  );
  return lines.join("\n");
}
