/**
 * The product page's "What's inside" and "Why this score" as plain data, for
 * the phone app. Uses the same panel, serving and drink rules as the site's
 * score view, so the two cannot disagree. Display only: nothing here scores.
 */
import type { Product } from "@/services/products/types";
import type { SláinteScoreResult } from "./types";
import { ADDITIVE_LEVEL_LABEL, ADDITIVE_ORDER, UNAUTHORISED_NOTE } from "./additives";
import { usesZeroSaltDefault } from "./foodScore";
import { buildMacroStrip, crackerPortion, defaultServingSize, drinkPortionMl, isDrinkProduct, opensPerServing } from "./macros";
import { buildNutrientPanel, type NutrientPanel, type NutrientPanelRow, panelForServing, parseServingGrams } from "./nutrientPanel";
import { naturalSugarSources, whyThisScore } from "./summary";
import { bandFor } from "./thresholds";
import { wholeFoodRowNotes } from "./wholeFoodSignals";

export interface BreakdownRow {
  key: string;
  label: string;
  icon: string;
  value: string;
  verdict: string;
  concern: string;
  daily: string | null;
  note: string | null;
}

export interface BreakdownView {
  key: string;
  label: string;
  note: string | null;
  macros: { key: string; label: string; value: string | null }[];
  good: BreakdownRow[];
  watch: BreakdownRow[];
}

export interface FoodBreakdown {
  /** The view to open on: bars and cans open on the whole portion. */
  opens: string;
  views: BreakdownView[];
  additives: BreakdownRow | null;
  /** Every additive on the label explained, most attention first. */
  additiveList: AdditiveNote[];
}

export interface AdditiveNote {
  name: string;
  concern: string;
  level: string;
  /** What it does in the food, such as Preservative. */
  role: string | null;
  explanation: string;
  notes: string[];
}

/** The site's additive cards as plain data: same names, levels, order and wording. */
export function additiveNotes(score: SláinteScoreResult): AdditiveNote[] {
  return [...score.additives]
    .sort((a, b) => ADDITIVE_ORDER.indexOf(a.concern) - ADDITIVE_ORDER.indexOf(b.concern))
    .map((a) => ({
      name: a.normalizedName,
      concern: a.concern,
      level: ADDITIVE_LEVEL_LABEL[a.concern],
      role: a.functionalClass ? a.functionalClass.charAt(0).toUpperCase() + a.functionalClass.slice(1) : null,
      explanation: a.explanation,
      notes: [
        ...(a.euFoodStatus === "not_currently_authorised_for_food" ? [UNAUTHORISED_NOTE] : []),
        ...(a.regulatoryNote ? [a.regulatoryNote] : []),
      ],
    }));
}

/** Drink wording: a whole can or bottle, or 100 ml, never "100 g". */
export function asMillilitres<T extends { negatives: { daily?: string | undefined }[]; positives: { daily?: string | undefined }[] }>(
  panel: T,
  portionMl: number | undefined,
): T {
  const fix = (text: string | undefined) =>
    text
      ?.replace(/A 100 g portion is/g, "100 ml is")
      .replace(/One serving is/g, portionMl !== undefined ? `The whole ${portionMl} ml is` : "One serving is");
  const rows = <R extends { daily?: string | undefined }>(list: R[]) => list.map((row) => ({ ...row, daily: fix(row.daily) }));
  return { ...panel, negatives: rows(panel.negatives), positives: rows(panel.positives) };
}

export function foodBreakdown(product: Product, score: SláinteScoreResult): FoodBreakdown {
  const packServing = product.nutriments.servingSize;
  const servingText = crackerPortion(product, packServing) ?? packServing ?? defaultServingSize(product);
  const panel = buildNutrientPanel(product, score, servingText, usesZeroSaltDefault(product));
  const drink = isDrinkProduct(product, servingText);
  const drinkMl = drink ? drinkPortionMl(servingText) : undefined;
  const servingGrams = drink ? drinkMl : parseServingGrams(servingText);

  const naturalSugars = naturalSugarSources(product.ingredientsText).length > 0;
  const notes: Partial<Record<string, string>> = wholeFoodRowNotes(product);
  const row = (r: NutrientPanelRow): BreakdownRow => ({
    key: r.key,
    label: r.label,
    icon: r.icon,
    value: r.value,
    verdict: r.verdict,
    concern: r.concern,
    daily: r.daily ?? null,
    note: (naturalSugars && r.key === "sugars" ? "All natural" : notes[r.key]) ?? r.note ?? null,
  });
  const view = (key: string, label: string, note: string | null, p: NutrientPanel, grams: number | undefined): BreakdownView => ({
    key,
    label,
    note,
    macros: buildMacroStrip(product.nutriments, grams).map((m) => ({ key: m.key, label: m.label, value: m.value ?? null })),
    good: p.positives.filter((r) => r.key !== "additives").map(row),
    watch: p.negatives.filter((r) => r.key !== "additives").map(row),
  });

  const additiveRow = [...panel.positives, ...panel.negatives].find((r) => r.key === "additives");
  const additives = additiveRow ? row(additiveRow) : null;
  const additiveList = additiveNotes(score);

  // Drinks read in ml and show the whole can or bottle, with no switch.
  if (drink) {
    const p = drinkMl !== undefined ? panelForServing(panel, product, drinkMl) : panel;
    const v = view(drinkMl !== undefined ? "serving" : "per100", `Per ${drinkMl ?? 100} ml`, null, asMillilitres(p, drinkMl), drinkMl);
    return { opens: v.key, views: [v], additives, additiveList };
  }
  const views = [view("per100", "Per 100 g", null, panel, undefined)];
  if (servingGrams !== undefined) {
    views.push(view("serving", "Per serving", servingText ? `One serving: ${servingText}` : null, panelForServing(panel, product, servingGrams), servingGrams));
  }
  return { opens: servingGrams !== undefined && opensPerServing(product, servingGrams) ? "serving" : "per100", views, additives, additiveList };
}

export function foodWhy(product: Product, score: SláinteScoreResult): { title: string; reasons: string[] } | null {
  const reasons = whyThisScore(score.reasons, score.score, product);
  if (reasons.length === 0) return null;
  return { title: `Why this score is ${bandFor(score.score).band.toLowerCase()}`, reasons };
}
