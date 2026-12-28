/**
 * The scored view of a product: cosmetics are scored on their ingredient list,
 * food and supplements on nutrition plus ingredients. Shared by the product
 * page and by a label photographed on the spot, so both look identical.
 */

import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { useSession } from "@/hooks/use-session";
import { writeProductSummary } from "@/utils/summary.functions";
import type { Product } from "@/services/products/types";
import { calculateFoodScore, meetsFoodMinimumData, usesZeroSaltDefault } from "@/services/score/foodScore";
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
import { ingredientSummaryFor, summaryFor } from "@/services/score/productSummary";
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
import { MethodologyLink } from "@/components/nura/better-choices";
import { CosmeticScoreHero } from "@/components/nura/cosmetic-score-hero";
import { isElectrolyteProduct } from "@/services/score/electrolytes";
import { CosmeticWhatsInside } from "@/components/nura/cosmetic-whats-inside";
import { CosmeticIngredients, fragranceSummary } from "@/components/nura/cosmetic-ingredients";
import { calculateSupplementScore, isSupplementProduct } from "@/services/score/supplementScore";
import { isMedicineProduct } from "@/services/score/medicine";
import { asMillilitres } from "@/services/score/phoneBreakdown";

/**
 * The sentence under a food score. A product with no line yet has one written
 * and saved the first time a signed-in person opens it; visitors never start that.
 */
function FoodSummary({ barcode, saved, write }: { barcode: string; saved: string | null; write: boolean }) {
  const { user } = useSession();
  const writeSummary = useServerFn(writeProductSummary);
  const written = useQuery({
    queryKey: ["product-summary", barcode],
    queryFn: () => writeSummary({ data: { barcode } }),
    enabled: write && !saved && !!user,
    staleTime: Infinity,
    retry: false,
  });
  const text = saved ?? written.data?.summary ?? null;
  const box = "rounded-2xl border border-border bg-muted px-4 py-3 text-sm leading-relaxed text-foreground";
  if (text) return <p data-testid="product-summary" className={box}>{text}</p>;
  if (!written.isFetching) return null;
  return (
    <div className={box} role="status" aria-label="Writing the summary">
      <div className="h-3.5 w-11/12 animate-pulse rounded bg-foreground/10" />
      <div className="mt-2 h-3.5 w-2/3 animate-pulse rounded bg-foreground/10" />
    </div>
  );
}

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
  const panel = score ? buildNutrientPanel(product, score, servingText, usesZeroSaltDefault(product)) : null;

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
          const lead = ingredientSummaryFor(product, cosmetic);
          const fragrance = fragranceSummary(cosmetic.ingredients);
          const summary = lead ? { lead, note: fragrance ? `${fragrance.lead} ${fragrance.note}` : undefined } : fragrance;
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
    const summary = ingredientSummaryFor(product, supplement, true);
    return (
      <div className="space-y-4">
        <CosmeticScoreHero result={supplement} oneLiner={oneLiner} supplement electrolyte={isElectrolyteProduct(product)} />
        {summary ? (
          <div className="rounded-2xl border border-border bg-muted px-4 py-3 text-sm leading-relaxed text-foreground">
            {summary}
          </div>
        ) : null}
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
    // Curated copy wins, otherwise the summary is written from this label.
    const summaryText = summaryFor(product, score);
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
        <FoodSummary barcode={product.barcode} saved={summaryText} write={!preview} />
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
