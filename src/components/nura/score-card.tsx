import { AlertTriangle, Check, Minus } from "lucide-react";
import type { NuraScoreResult } from "@/services/score/types";

function toneClasses(score: number): string {
  if (score >= 75) return "text-primary";
  if (score >= 60) return "text-foreground";
  if (score >= 40) return "text-amber-600 dark:text-amber-500";
  return "text-destructive";
}

function Bar({ label, value }: { label: string; value: number }) {
  return (
    <div className="space-y-2">
      <div className="flex items-baseline justify-between text-xs font-bold uppercase tracking-[0.16em] text-muted-foreground">
        <span>{label}</span>
        <span className="text-foreground">{value}</span>
      </div>
      <div className="h-2 w-full overflow-hidden rounded-full bg-muted">
        <div
          className="h-full rounded-full bg-primary"
          style={{ width: `${Math.max(2, value)}%` }}
        />
      </div>
    </div>
  );
}

export function ScoreCard({ result }: { result: NuraScoreResult }) {
  return (
    <section className="space-y-8 rounded-2xl border border-border bg-card p-8">
      <div className="text-center">
        <h2 className="text-xs font-bold uppercase tracking-[0.22em] text-muted-foreground">
          Nura Score
        </h2>
        <p className={`pt-2 text-[4.5rem] font-bold leading-none ${toneClasses(result.score)}`}>
          {result.score}
          <span className="text-2xl text-muted-foreground"> / 100</span>
        </p>
        <p className="pt-2 text-base font-bold">{result.band}</p>
        <p className="pt-1 text-xs font-bold uppercase tracking-[0.18em] text-muted-foreground">
          {result.confidence} confidence
        </p>
      </div>

      {result.criticalFlag && (
        <div className="flex items-start gap-3 rounded-xl border border-destructive/40 bg-destructive/5 p-4 text-sm">
          <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-destructive" aria-hidden />
          <p>Contains an ingredient Nura has classified as high concern.</p>
        </div>
      )}

      <ul className="space-y-2 text-sm text-muted-foreground">
        {result.reasons.map((reason) => (
          <li key={reason} className="flex items-start gap-2">
            <Minus className="mt-1.5 h-3 w-3 shrink-0 text-primary" aria-hidden />
            <span>{reason}</span>
          </li>
        ))}
      </ul>

      <div className="space-y-5">
        <h3 className="text-xs font-bold uppercase tracking-[0.18em] text-muted-foreground">
          How the score is built
        </h3>
        <div className="grid gap-5 sm:grid-cols-3">
          <Bar label="Nutrition 70%" value={result.nutrition.normalizedScore} />
          <Bar label="Ingredients 20%" value={result.ingredientScore} />
          <Bar label="Quality 10%" value={result.qualityScore} />
        </div>
        <ul className="space-y-2 text-sm">
          {[
            { label: "Nutrition", weight: 70, value: result.nutrition.normalizedScore },
            { label: "Ingredients and additives", weight: 20, value: result.ingredientScore },
            { label: "Processing and quality", weight: 10, value: result.qualityScore },
          ].map((part) => (
            <li
              key={part.label}
              className="flex items-baseline justify-between gap-4 border-b border-border pb-2 last:border-0"
            >
              <span className="text-muted-foreground">{part.label}</span>
              <span className="font-bold">
                {Math.round((part.value * part.weight) / 100)} of {part.weight} points
              </span>
            </li>
          ))}
        </ul>
        <p className="text-sm text-muted-foreground">
          Nutrient profile grade {result.nutrition.grade} for the {result.nutrition.category.replace("_", " ")} category.
        </p>
      </div>

      {false && result.flaggedIngredients.length > 0 && (
        <div className="space-y-3">
          <h3 className="text-xs font-bold uppercase tracking-[0.18em] text-muted-foreground">
            Ingredients Nura flags
          </h3>
          <ul className="space-y-3">
            {result.flaggedIngredients.map((item) => (
              <li key={item.normalizedName} className="rounded-xl border border-border p-4">
                <p className="text-sm font-bold">
                  {item.normalizedName}
                  <span className="pl-2 text-xs font-bold uppercase tracking-[0.14em] text-muted-foreground">
                    {item.concern} concern
                  </span>
                </p>
                <p className="pt-1 text-sm text-muted-foreground">{item.explanation}</p>
              </li>
            ))}
          </ul>
        </div>
      )}

      <div className="flex flex-wrap justify-center gap-x-6 gap-y-2 border-t border-border pt-6 text-xs font-bold uppercase tracking-[0.14em] text-muted-foreground">
        {result.confidenceChecks.map((check) => (
          <span key={check.label} className="inline-flex items-center gap-1.5">
            {check.present ? (
              <Check className="h-3.5 w-3.5 text-primary" aria-hidden />
            ) : (
              <Minus className="h-3.5 w-3.5" aria-hidden />
            )}
            {check.label}
          </span>
        ))}
      </div>

      <p className="text-center text-xs text-muted-foreground">
        Calculated with deterministic rules based on the updated Nutri-Score nutrient profile plus
        Nura's ingredient and quality layers. Decision support, not medical advice.
      </p>
    </section>
  );
}
