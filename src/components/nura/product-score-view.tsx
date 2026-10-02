/**
 * The scored view of a product: cosmetics are scored on their ingredient list,
 * food and supplements on nutrition plus ingredients. Shared by the product
 * page and by a label photographed on the spot, so both look identical.
 */

import { useState } from "react";
import type { Product } from "@/services/products/types";
import { calculateFoodScore } from "@/services/score/foodScore";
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
import { bandFor } from "@/services/score/thresholds";
import { scoreHighlights, whyThisScore } from "@/services/score/summary";
import { cosmeticOneLiner, productOneLiner } from "@/services/score/oneLiner";
import { ScoreHero } from "@/components/nura/score-hero";
import { WhatsInside } from "@/components/nura/whats-inside";
import { WhyThisScore } from "@/components/nura/why-this-score";
import { DietContextChips } from "@/components/nura/diet-context";
import { BetterChoices, MethodologyLink } from "@/components/nura/better-choices";
import { CosmeticScoreHero } from "@/components/nura/cosmetic-score-hero";
import { CosmeticWhatsInside } from "@/components/nura/cosmetic-whats-inside";
import { CosmeticIngredients } from "@/components/nura/cosmetic-ingredients";
import { calculateSupplementScore, isSupplementProduct } from "@/services/score/supplementScore";

export function hasNutritionData(product: Product): boolean {
  const n = product.nutriments;
  return [n.energyKcal100g, n.sugars100g, n.saturatedFat100g, n.salt100g].some(
    (value) => typeof value === "number",
  );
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
  const [panelMode, setPanelMode] = useState<"100g" | "serving">("100g");
  const cosmetic = isCosmeticProduct(product) ? calculateCosmeticScore(product) : null;
  const supplementPath = !cosmetic && isSupplementProduct(product);
  const supplement = supplementPath ? calculateSupplementScore(product) : null;
  const score = !cosmetic && !supplementPath && hasNutritionData(product) ? calculateFoodScore(product) : null;
  const panel = score ? buildNutrientPanel(product, score, servingSize) : null;

  if (cosmetic) {
    const household = isHouseholdProduct(product);
    return (
      <div className="space-y-4">
        <CosmeticScoreHero
          result={cosmetic}
          household={household}
          oneLiner={cosmeticOneLiner(cosmetic, household, bandFor(cosmetic.score).verdict)}
        />
        <CosmeticWhatsInside result={cosmetic} />
        {preview ? null : <CosmeticIngredients items={cosmetic.ingredients} />}
        {preview ? null : <MethodologyLink category="cosmetics" />}
      </div>
    );
  }

  if (supplement) {
    const worst = supplement.ingredients.find((entry) => entry.known && entry.concern === "high");
    const oneLiner = worst
      ? `${worst.group ?? worst.displayName} is what caps this score.`
      : supplement.counts.moderate > 0
        ? "Nothing restricted, but some of what surrounds the active is worth a look."
        : "A clean list around the active ingredient.";
    return (
      <div className="space-y-4">
        <CosmeticScoreHero result={supplement} oneLiner={oneLiner} supplement />
        <CosmeticWhatsInside result={supplement} />
        {preview ? null : <CosmeticIngredients items={supplement.ingredients} />}
        {preview ? null : <MethodologyLink category="supplements" />}
      </div>
    );
  }

  if (score && panel) {
    const servingGrams = parseServingGrams(servingSize);
    const activePanel =
      panelMode === "serving" && servingGrams !== undefined
        ? panelForServing(panel, product, servingGrams)
        : panel;
    return (
      <div className="space-y-4">
        <ScoreHero
          result={score}
          highlights={scoreHighlights(panel)}
          oneLiner={productOneLiner(product, score)}
        />
        {product.dataWarnings?.length ? (
          <p className="rounded-2xl border border-border bg-muted px-4 py-3 text-sm text-muted-foreground">
            Some nutrition data listed for this product looks unreliable
            {` (${product.dataWarnings[0]})`}, so this score is provisional. Snap the label below and
            we will score it on the real panel.
          </p>
        ) : null}
        <DietContextChips context={buildDietContext(product, score)} />
        <WhatsInside
          {...activePanel}
          additives={score.additives}
          mode={servingGrams !== undefined ? panelMode : undefined}
          onModeChange={servingGrams !== undefined ? setPanelMode : undefined}
          servingLabel={servingSize}
        />
        {preview ? null : <WhyThisScore score={score.score} reasons={whyThisScore(score.reasons)} />}
        {preview ? null : <BetterChoices score={score.score} />}
        {preview ? null : <MethodologyLink />}
      </div>
    );
  }

  return (
    <section className="space-y-3 rounded-2xl border border-border bg-card p-8 text-center">
      <h2 className="text-xs font-bold uppercase tracking-[0.22em] text-muted-foreground">
        Sláinte Score
      </h2>
      <p className="text-base font-bold">Not enough data to score yet</p>
      <p className="text-sm text-muted-foreground">
        {isCosmeticProduct(product)
          ? "We found this product but the open databases do not list its ingredient list, so we will not guess a score."
          : supplementPath
            ? "We found this supplement but the open databases do not list a readable ingredient list, so we will not guess a score. Snap the back of the pack below and we will read it."
            : "We found this product but the open databases do not list its nutrition panel, so we will not guess a score. Supplements and own brand products are often missing this."}
      </p>
    </section>
  );
}
