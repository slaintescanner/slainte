import { Check } from "lucide-react";
import type { IngredientAssessment } from "@/services/score/types";
import {
  ADDITIVE_ORDER,
  AdditiveDetail,
  additiveTone,
} from "@/components/nura/additive-detail";

export function AdditiveBreakdown({
  additives,
}: {
  additives: IngredientAssessment[];
}) {
  const sorted = [...additives].sort(
    (a, b) => ADDITIVE_ORDER.indexOf(a.concern) - ADDITIVE_ORDER.indexOf(b.concern),
  );
  const flaggedCount = sorted.filter(
    (item) => item.concern === "high" || item.concern === "moderate",
  ).length;

  return (
    <section className="space-y-4">
      <div className="flex items-baseline justify-between gap-4">
        <h2 className="text-lg font-bold sm:text-xl">Additives</h2>
        <span className="text-xs font-bold uppercase tracking-[0.16em] text-muted-foreground">
          {sorted.length === 0
            ? "None declared"
            : `${sorted.length} found, ${flaggedCount} flagged`}
        </span>
      </div>

      {sorted.length === 0 ? (
        <div className="flex items-center gap-3 rounded-2xl border border-risk-free/40 bg-card p-5">
          <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-risk-free">
            <Check className="h-4 w-4 text-background" aria-hidden />
          </span>
          <p className="text-sm">No additives were declared on this label.</p>
        </div>
      ) : (
        <ul className="space-y-3">
          {sorted.map((item) => (
            <li
              key={item.normalizedName}
              className={`rounded-2xl border bg-card p-5 ${additiveTone(item.concern).ring}`}
            >
              <AdditiveDetail item={item} />
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
