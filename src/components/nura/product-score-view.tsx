/**
 * The scored view of a product: cosmetics are scored on their ingredient list,
 * food and supplements on nutrition plus ingredients. Shared by the product
 * page and by a label photographed on the spot, so both look identical.
 */

import { useState } from "react";
import type { Product } from "@/services/products/types";
import { calculateFoodScore, meetsFoodMinimumData } from "@/services/score/foodScore";
import {
  calculateCosmeticScore,
  isCosmeticProduct,
  isHouseholdProduct,
} from "@/services/score/cosmeticScore";
import {
  buildNutrientPanel,
  panelForServing,
  parseServingGrams,
} from "@/services/score/nutrientPanel";
import { buildDietContext } from "@/services/score/dailyReference";
import { productSummary } from "@/services/score/productSummary";
import { dynamicSummary, usesDynamicCopy } from "@/services/score/dynamicCopy";
import { bandFor } from "@/services/score/thresholds";
import { naturalSugarSources, whyThisScore } from "@/services/score/summary";
import { wholeFoodRowNotes } from "@/services/score/wholeFoodSignals";
import { cosmeticOneLiner, cosmeticTypeLine, foodHeadline, supplementOneLiner } from "@/services/score/oneLiner";
import { ScoreHero } from "@/components/nura/score-hero";
import { WhatsInside } from "@/components/nura/whats-inside";
import { MacroStrip } from "@/components/nura/macro-strip";
import {
  buildMacroStrip,
  crackerPortion,
  defaultServingSize,
  drinkPortionMl,
  isDrinkProduct,
  opensPerServing,
} from "@/services/score/macros";
import { WhyThisScore } from "@/components/nura/why-this-score";
import { DietContextChips } from "@/components/nura/diet-context";
import { MethodologyLink } from "@/components/nura/better-choices";
import { CosmeticScoreHero } from "@/components/nura/cosmetic-score-hero";
import { isElectrolyteProduct } from "@/services/score/electrolytes";
import { CosmeticWhatsInside } from "@/components/nura/cosmetic-whats-inside";
import { CosmeticIngredients, fragranceSummary } from "@/components/nura/cosmetic-ingredients";
import { calculateSupplementScore, isSupplementProduct } from "@/services/score/supplementScore";
import { isMedicineProduct } from "@/services/score/medicine";

export function hasNutritionData(product: Product): boolean {
  return meetsFoodMinimumData(product);
}

export function ProductScoreView({
  product,
  servingSize,
  preview = false,
}: {
  product: Product;
  /** Score card and what's inside only, for showing a product as an example. */
  preview?: boolean;
  /** Pack-stated serving (e.g. "30 g"), shown as per-serving calories when known. */
  servingSize?: string | undefined;
}) {
  // null until the reader picks: bars open per serving, everything else per 100 g.
  const [chosenMode, setPanelMode] = useState<"100g" | "serving" | null>(null);
  const packServing = servingSize ?? product.nutriments.servingSize;
  // Crackers show a realistic plateful instead of the pack's single cracker.
  const servingText = crackerPortion(product, packServing) ?? packServing ?? defaultServingSize(product);
  if (isMedicineProduct(product)) {
    return (
      <section className="space-y-3 rounded-2xl border border-border bg-card p-8 text-center">
        <h2 className="text-xs font-bold uppercase tracking-[0.22em] text-muted-foreground">
          Medicine – not scored
        </h2>
        <p className="text-base font-bold">This is a medicine, so Sláinte doesn't give it a score.</p>
        <p className="text-sm text-muted-foreground">
          Its active ingredients are there to treat something, not as everyday ingredients, so a quality
          score would be misleading. Follow the leaflet, and ask a pharmacist if you're unsure.
        </p>
      </section>
    );
  }
  const cosmetic = isCosmeticProduct(product) ? calculateCosmeticScore(product) : null;
  const supplementPath = !cosmetic && isSupplementProduct(product);
  const supplement = supplementPath ? calculateSupplementScore(product) : null;
  const score = !cosmetic && !supplementPath && hasNutritionData(product) ? calculateFoodScore(product) : null;
  const panel = score ? buildNutrientPanel(product, score, servingText) : null;

  if (cosmetic) {
    const household = isHouseholdProduct(product);
    return (
      <div className="space-y-4">
        <CosmeticScoreHero
          result={cosmetic}
          household={household}
          oneLiner={cosmeticTypeLine(cosmetic, product) ?? cosmeticOneLiner(cosmetic, household, bandFor(cosmetic.score).verdict)}
        />
        {(() => {
          const curated = productSummary(product.barcode);
          const summary: { lead: string; note?: string } | null = curated
            ? { lead: curated }
            : fragranceSummary(cosmetic.ingredients);
          return summary ? (
            <div className="rounded-2xl border border-border bg-muted px-4 py-3 text-sm leading-relaxed text-foreground">
              <p>{summary.lead}</p>
              {summary.note ? <p className="mt-2">{summary.note}</p> : null}
            </div>
          ) : null;
        })()}
        <CosmeticWhatsInside result={cosmetic} />
        {preview ? null : <CosmeticIngredients items={cosmetic.ingredients} />}
        {preview ? null : <MethodologyLink category="cosmetics" />}
      </div>
    );
  }

  if (supplement) {
    const oneLiner = supplementOneLiner(supplement, product);
    return (
      <div className="space-y-4">
        <CosmeticScoreHero result={supplement} oneLiner={oneLiner} supplement electrolyte={isElectrolyteProduct(product)} />
        <CosmeticWhatsInside result={supplement} />
        {preview ? null : <CosmeticIngredients items={supplement.ingredients} />}
        {preview ? null : <MethodologyLink category="supplements" />}
      </div>
    );
  }

  if (score && panel) {
    // Drinks read per ml and show the whole can or bottle, with no switch.
    const drink = isDrinkProduct(product, servingText);
    const drinkMl = drink ? drinkPortionMl(servingText) : undefined;
    const servingGrams = drink ? drinkMl : parseServingGrams(servingText);
    const panelMode = drink
      ? drinkMl !== undefined ? "serving" : "100g"
      : chosenMode ?? (opensPerServing(product, servingGrams) ? "serving" : "100g");
    const basePanel =
      panelMode === "serving" && servingGrams !== undefined
        ? panelForServing(panel, product, servingGrams)
        : panel;
    const activePanel = drink ? asMillilitres(basePanel, drinkMl) : basePanel;
    const showSwitch = !drink && servingGrams !== undefined;
    const summaryText =
      productSummary(product.barcode) ??
      (usesDynamicCopy(product) ? dynamicSummary(product, score) : null);
    return (
      <div className="space-y-4">
        <ScoreHero
          result={score}
          oneLiner={foodHeadline(product, score)}
        />
        <MacroStrip
          pills={buildMacroStrip(
            product.nutriments,
            panelMode === "serving" ? servingGrams : undefined,
          )}
          perServing={panelMode === "serving" && servingGrams !== undefined}
          servingGrams={servingGrams}
        />
        {product.dataWarnings?.length ? (
          <p className="rounded-2xl border border-border bg-muted px-4 py-3 text-sm text-muted-foreground">
            Some nutrition data listed for this product looks unreliable
            {` (${product.dataWarnings[0]})`}, so this score is provisional. Snap the label below and
            we will score it on the real panel.
          </p>
        ) : null}
        {summaryText ? (
          <p className="rounded-2xl border border-border bg-muted px-4 py-3 text-sm leading-relaxed text-foreground">
            {summaryText}
          </p>
        ) : (
          <DietContextChips
            context={buildDietContext(product, score)}
            culinaryPaste={score.culinaryPaste === true}
          />
        )}
        <WhatsInside
          {...activePanel}
          additives={score.additives}
          culinaryPaste={score.culinaryPaste === true}
          naturalSugars={naturalSugarSources(product.ingredientsText).length > 0}
          rowNotes={wholeFoodRowNotes(product)}
          mode={showSwitch ? panelMode : undefined}
          onModeChange={showSwitch ? setPanelMode : undefined}
          servingLabel={servingText}
          fixedLabel={drink ? `Per ${drinkMl ?? 100} ml` : undefined}
        />
        {preview ? null : <WhyThisScore score={score.score} reasons={whyThisScore(score.reasons, score.score, product)} />}
        {preview ? null : <MethodologyLink />}
      </div>
    );
  }

  return (
    <section className="space-y-3 rounded-2xl border border-border bg-card p-8 text-center">
      <h2 className="text-xs font-bold uppercase tracking-[0.22em] text-muted-foreground">
        Sláinte Score
      </h2>
      <p className="text-base font-bold">Not enough verified label data to calculate a Sláinte Score.</p>
      <p className="text-sm text-muted-foreground">
        {isCosmeticProduct(product)
          ? "We found this product but the open databases do not list its ingredient list, so we will not guess a score."
          : supplementPath
            ? "We found this supplement but the open databases do not list a readable ingredient list, so we will not guess a score. Snap the back of the pack below and we will read it."
            : "We need energy, sugars, saturated fat and salt per 100 g, plus the ingredient list, and this record is missing some of them. We will not guess. Snap the back of the pack below to add the label."}
      </p>
    </section>
  );
}

/** Drink wording: a whole can or bottle, or 100 ml, never "100 g". */
function asMillilitres<T extends { negatives: { daily?: string | undefined }[]; positives: { daily?: string | undefined }[] }>(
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
